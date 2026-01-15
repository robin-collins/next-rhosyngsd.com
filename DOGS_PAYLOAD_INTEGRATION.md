# Dogs PayloadCMS Integration

> **Decision (2026-01-15)**: Option B selected - Dog photos managed via PayloadCMS `dog-photos` collection for unified admin experience.

This document details options for integrating dog record management into PayloadCMS to provide a unified administration backend.

## Current State

### Existing Architecture

- **Dogs Table**: PostgreSQL table with ~53,000 records and 30+ fields
- **Dog Photos**: Separate `dog_photos` table linking photos to dogs via `dog_name` VARCHAR
- **PayloadCMS**: Manages articles, news, FAQ, encyclopedia, for-sale listings, legal pages
- **Dog Data**: Currently NOT managed through PayloadCMS

### Key Dog Fields

```
name, sex, dob, color, sire, dam, breeder, owner,
hd_score, ed_score, dm_result, haemophilia_status,
titles, breed_survey, koer_report, microchip,
is_stud_dog, is_female, is_upcoming, featured_order
```

### Photo Requirements (from SPEC.md)

- Single photo: Display as single image
- Multiple photos: Display as carousel
- Photos linked by dog name (requires exact match)

---

## Integration Options

### Option A: Full Migration to PayloadCMS Collection ❌ NOT SELECTED

**Description**: Create a PayloadCMS `Dogs` collection mirroring the PostgreSQL schema.

**Pros**:

- Single unified admin interface
- PayloadCMS handles CRUD, validation, hooks
- Automatic API generation
- Built-in revision history

**Cons**:

- 53,000 records is large for PayloadCMS
- Performance concerns with relationship queries
- Complex pedigree queries (5-gen recursive CTE) harder in PayloadCMS
- Requires data migration and ongoing sync strategy

**Recommendation**: Not recommended due to scale and query complexity.

---

### Option B: Hybrid - PayloadCMS Admin UI with PostgreSQL Backend ✅ SELECTED

**Description**: Create custom PayloadCMS admin views that query the existing PostgreSQL `dogs` table directly.

**Pros**:

- Keeps optimized PostgreSQL schema and indexes
- Preserves complex pedigree queries (recursive CTEs)
- Single admin UI for all content
- No data migration needed

**Cons**:

- Requires custom admin components
- More development effort
- PayloadCMS hooks/plugins don't apply to custom tables

**Recommendation**: **SELECTED** - Best balance of functionality and performance.

---

### Option C: Standalone Dog Admin ❌ NOT SELECTED

**Description**: Build separate Next.js admin pages for dog management outside PayloadCMS.

**Pros**:

- Full control over UI/UX
- Direct PostgreSQL access
- No PayloadCMS limitations

**Cons**:

- Two separate admin interfaces
- Duplicate authentication/authorization logic
- Inconsistent admin experience

**Recommendation**: Not recommended - contradicts single-backend goal.

---

## Recommended Approach: Option B Implementation

### Architecture Overview

```
PayloadCMS Admin Panel
├── Standard Collections (Articles, News, FAQ, etc.)
├── Custom Admin Views
│   ├── /admin/dogs (list view with search)
│   ├── /admin/dogs/[id] (edit view)
│   └── /admin/dogs/photos (photo management)
└── API Routes
    ├── /api/dogs/search (typeahead endpoint)
    └── /api/dogs/[id] (CRUD operations)
```

### Phase 1: Dog Search API (Typeahead)

Create API endpoint for typeahead dog name search:

```typescript
// app/api/dogs/search/route.ts
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";

  if (query.length < 2) {
    return Response.json({ dogs: [] });
  }

  // Uses pg_trgm for fuzzy matching
  const dogs = await db.query(
    `
    SELECT id, name, sex, dob
    FROM dogs
    WHERE name ILIKE $1
       OR name % $2
    ORDER BY similarity(name, $2) DESC
    LIMIT 20
  `,
    [`%${query}%`, query],
  );

  return Response.json({ dogs: dogs.rows });
}
```

### Phase 2: Photo-to-Dog Linking

#### Option 2A: Extend PayloadCMS Media Collection ❌ NOT SELECTED

~~Add a `linkedDog` field to existing Media collection:~~

```typescript
// collections/Media.ts
{
  name: 'linkedDogName',
  type: 'text',
  admin: {
    components: {
      Field: DogTypeaheadField, // Custom component
    },
  },
},
{
  name: 'linkedDogId',
  type: 'number',
  admin: { hidden: true },
}
```

#### Option 2B: Dedicated DogPhotos Collection ✅ SELECTED

Create separate collection for dog-specific photos:

```typescript
// collections/DogPhotos.ts
import { CollectionConfig } from "payload";

export const DogPhotos: CollectionConfig = {
  slug: "dog-photos",
  admin: {
    useAsTitle: "filename",
    group: "Dogs",
  },
  upload: {
    staticDir: "../uploads/dogs",
    mimeTypes: ["image/*"],
  },
  fields: [
    {
      name: "dogName",
      type: "text",
      required: true,
      admin: {
        components: {
          Field: "@/components/admin/DogTypeaheadField",
        },
      },
    },
    {
      name: "dogId",
      type: "number",
      admin: { readOnly: true },
      hooks: {
        beforeChange: [
          async ({ value, data, req }) => {
            // Lookup dog ID from name
            if (data?.dogName) {
              const result = await req.payload.db.query(
                "SELECT id FROM dogs WHERE name = $1",
                [data.dogName],
              );
              return result.rows[0]?.id || null;
            }
            return value;
          },
        ],
      },
    },
    {
      name: "displayOrder",
      type: "number",
      defaultValue: 0,
      admin: {
        description: "Order in carousel (lower = first)",
      },
    },
    {
      name: "caption",
      type: "text",
    },
  ],
};
```

### Phase 3: Typeahead Field Component

```typescript
// components/admin/DogTypeaheadField.tsx
'use client'

import { useField } from '@payloadcms/ui'
import { useState, useEffect, useCallback } from 'react'
import debounce from 'lodash/debounce'

export const DogTypeaheadField = ({ path, field }) => {
  const { value, setValue } = useField({ path })
  const [suggestions, setSuggestions] = useState([])
  const [isOpen, setIsOpen] = useState(false)
  const [inputValue, setInputValue] = useState(value || '')

  const searchDogs = useCallback(
    debounce(async (query: string) => {
      if (query.length < 2) {
        setSuggestions([])
        return
      }
      const res = await fetch(`/api/dogs/search?q=${encodeURIComponent(query)}`)
      const data = await res.json()
      setSuggestions(data.dogs)
      setIsOpen(true)
    }, 300),
    []
  )

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    setInputValue(newValue)
    searchDogs(newValue)
  }

  const handleSelect = (dog: { name: string }) => {
    setInputValue(dog.name)
    setValue(dog.name)
    setIsOpen(false)
  }

  return (
    <div className="field-type text">
      <label className="field-label">{field.label || 'Dog Name'}</label>
      <input
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        onFocus={() => inputValue.length >= 2 && setIsOpen(true)}
        onBlur={() => setTimeout(() => setIsOpen(false), 200)}
        placeholder="Start typing dog name..."
        className="field-input"
      />
      {isOpen && suggestions.length > 0 && (
        <ul className="typeahead-dropdown">
          {suggestions.map((dog) => (
            <li
              key={dog.id}
              onClick={() => handleSelect(dog)}
              className="typeahead-item"
            >
              <span className="dog-name">{dog.name}</span>
              <span className="dog-meta">
                {dog.sex} | {dog.dob}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
```

### Phase 4: Custom Admin Views for Dog Management

#### Dog List View

```typescript
// app/(payload)/admin/dogs/page.tsx
import { getPayload } from 'payload'
import config from '@payload-config'
import { DogListClient } from './DogListClient'

export default async function DogsAdminPage() {
  // Server component fetches initial data
  const payload = await getPayload({ config })

  // Direct PostgreSQL query for dogs
  const dogs = await payload.db.drizzle.execute(`
    SELECT id, name, sex, dob, is_stud_dog, is_female, is_upcoming
    FROM dogs
    ORDER BY name
    LIMIT 50
  `)

  return (
    <div className="dogs-admin">
      <h1>Dog Management</h1>
      <DogListClient initialDogs={dogs.rows} />
    </div>
  )
}
```

### Phase 5: Fetching Photos for Dog Profile

Query dog photos for display on dog detail page:

```typescript
// lib/dogs.ts
export async function getDogWithPhotos(dogId: number) {
  const dog = await db.query("SELECT * FROM dogs WHERE id = $1", [dogId]);

  // Get photos from PayloadCMS
  const payload = await getPayload({ config });
  const photos = await payload.find({
    collection: "dog-photos",
    where: {
      dogId: { equals: dogId },
    },
    sort: "displayOrder",
  });

  return {
    ...dog.rows[0],
    photos: photos.docs,
  };
}
```

---

## Implementation Phases

| Phase | Description                         | Effort |
| ----- | ----------------------------------- | ------ |
| 1     | Dog search API with pg_trgm         | Small  |
| 2     | DogPhotos collection with typeahead | Medium |
| 3     | Typeahead field component           | Medium |
| 4     | Custom dog list/edit admin views    | Large  |
| 5     | Photo carousel integration          | Small  |

**Recommended MVP**: Phases 1-3 (photo linking with typeahead)

**Full Integration**: All phases

---

## Migration Impact (Option B)

Selecting Option B requires these additional changes:

### Database Schema Changes

- **Remove**: `dog_photos` table from PostgreSQL schema
- **Update**: SQL views to remove `photo_count` and `primary_photo_id` columns
- **Runtime Fetching**: Photo counts and primary photos will be fetched from PayloadCMS at runtime

### Migration Script Changes

- **File**: `scripts/migration/migrate-photos.ts`
- **Rewrite**: Use PayloadCMS API instead of direct PostgreSQL inserts
- **Target**: PayloadCMS `dog-photos` collection instead of `dog_photos` table

### Example Migration Script (Updated for Option B)

```typescript
// scripts/migration/migrate-photos.ts
import { getPayload } from "payload";
import config from "@payload-config";
import { readdir } from "fs/promises";
import { join } from "path";

async function migratePhotos() {
  const payload = await getPayload({ config });
  const photosDir = "./legacy-photos";

  const files = await readdir(photosDir);

  for (const file of files) {
    // Extract dog name from filename
    const dogName = extractDogName(file);

    // Upload to PayloadCMS
    await payload.create({
      collection: "dog-photos",
      data: {
        dogName,
        displayOrder: 0,
      },
      filePath: join(photosDir, file),
    });

    console.log(`Migrated: ${file} -> ${dogName}`);
  }
}
```

### Query Changes

- **Before**: SQL views included `photo_count` and `primary_photo_id`
- **After**: Fetch photos separately via PayloadCMS API
- **Performance**: Consider caching photo metadata in ValKey/Redis

---

## Migration Considerations

### Existing dog_photos Table

If `dog_photos` table has existing data:

```sql
-- Migrate existing photos to PayloadCMS dog-photos collection
INSERT INTO dog_photos_payload (dog_name, dog_id, file_path, display_order)
SELECT
  dp.dog_name,
  d.id,
  dp.photo_path,
  dp.sort_order
FROM dog_photos dp
LEFT JOIN dogs d ON d.name = dp.dog_name;
```

### Data Validation

Before migration, validate dog name matches:

```sql
-- Find orphaned photos (no matching dog)
SELECT dp.dog_name, dp.photo_path
FROM dog_photos dp
LEFT JOIN dogs d ON d.name = dp.dog_name
WHERE d.id IS NULL;
```

---

## Security Considerations

- Admin views require PayloadCMS authentication
- API routes should verify admin session
- Typeahead endpoint can be rate-limited
- Photo uploads validated for file type and size

---

## Summary

**Selected Approach**: Option B (Hybrid) - CONFIRMED 2026-01-15

### Implementation Details

1. **DogPhotos Collection** in PayloadCMS for photo management ✅
   - Dedicated `dog-photos` collection (not extending Media)
   - Typeahead field for dog name selection
   - Automatic `dogId` lookup via beforeChange hook

2. **Typeahead Component** using `/api/dogs/search` with pg_trgm ✅
   - Fuzzy name matching
   - Real-time search suggestions
   - Auto-populates dog ID on selection

3. **Custom Admin Views** for dog CRUD (optional, Phase 4)
   - Custom admin panels within PayloadCMS
   - Direct PostgreSQL queries for dog data

4. **Keep PostgreSQL** `dogs` table for complex pedigree queries ✅
   - Preserves recursive CTE performance
   - Maintains existing indexes and optimizations

### Key Benefits

- Unified admin experience through PayloadCMS
- Optimized PostgreSQL queries for large dataset (53k records)
- Flexible photo management with dedicated collection
- No data migration required for dog records

### Migration Requirements

- Remove `dog_photos` table from PostgreSQL schema
- Rewrite photo migration script to use PayloadCMS API
- Update SQL views to remove photo-related columns
- Fetch photo data at runtime from PayloadCMS
