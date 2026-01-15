# Photo Migration Guide

This guide explains how to migrate dog photos from the legacy MariaDB database to PayloadCMS.

## Overview

The photo migration has been redesigned to use PayloadCMS directly instead of PostgreSQL:

- **Source**: Legacy MariaDB `dogsPhoto` table
- **Target**: PayloadCMS `dog-photos` upload collection
- **Benefits**: Unified admin interface, automatic image processing, no placeholder IDs

## Prerequisites

1. PayloadCMS initialized and running:

   ```bash
   pnpm payload:init
   ```

2. Legacy MariaDB database accessible with photo metadata

3. (Optional) Access to legacy photo files for full migration

## Migration Modes

### Mode 1: Metadata Only (Recommended for initial setup)

Migrate photo metadata without files. Files uploaded later via admin panel.

```bash
# Run migration without LEGACY_PHOTOS_DIR
pnpm tsx scripts/migration/migrate-photos.ts
```

**Workflow:**

1. Script creates PayloadCMS records with dog name, caption, display order
2. Upload image files manually via admin panel: `http://localhost:3000/admin/collections/dog-photos`
3. PayloadCMS automatically links files to existing metadata records

**Use case:** When legacy photo files are not readily accessible or require cleanup.

### Mode 2: Full Migration with Files

Migrate both metadata and image files in one step.

```bash
# Set environment variable to legacy photos directory
export LEGACY_PHOTOS_DIR=/path/to/legacy/photos

# Run migration with file uploads
pnpm tsx scripts/migration/migrate-photos.ts
```

**Workflow:**

1. Script reads metadata from MariaDB
2. Locates corresponding image files in `LEGACY_PHOTOS_DIR`
3. Uploads files to PayloadCMS with metadata
4. PayloadCMS generates thumbnails and optimized versions

**Use case:** When legacy photo files are organized and ready for migration.

## Configuration

### Environment Variables

```bash
# Source database (MariaDB)
SOURCE_DB_HOST=localhost
SOURCE_DB_PORT=3306
SOURCE_DB_USER=root
SOURCE_DB_PASSWORD=yourpassword
SOURCE_DB_NAME=rhosyngs_dogdb

# Target database (PostgreSQL for PayloadCMS)
DATABASE_URL=postgres://user:pass@localhost:5432/rhosyngsd

# PayloadCMS
PAYLOAD_SECRET=your-payload-secret

# Optional: Legacy photos directory
LEGACY_PHOTOS_DIR=/path/to/legacy/photos
```

### Migration Options

Standard migration options apply:

```bash
# Dry run (no data written)
DRY_RUN=true pnpm tsx scripts/migration/migrate-photos.ts

# Verbose output
VERBOSE=true pnpm tsx scripts/migration/migrate-photos.ts

# Continue on errors
CONTINUE_ON_ERROR=true pnpm tsx scripts/migration/migrate-photos.ts
```

## Utility Scripts

### Export Photo Mapping

Generate a JSON file listing all photos for manual upload reference:

```typescript
import { exportPhotoFileMapping } from "./migrate-photos";
import { getConfig } from "./config";

await exportPhotoFileMapping(getConfig(), "./photo-mapping.json");
```

This creates a file like:

```json
[
  {
    "photoId": 123,
    "fileName": "dog001.jpg",
    "dogName": "Bruno vom Rhosyn",
    "displayOrder": 0,
    "caption": "Bruno at 6 months",
    "uploadUrl": "http://localhost:3000/admin/collections/dog-photos/create"
  }
]
```

### Verify Dog Names

Check that all dog names in photos exist in the target database:

```typescript
import { verifyDogNames } from "./migrate-photos";
import { getConfig } from "./config";

await verifyDogNames(getConfig());
```

Output:

```
============================================================
Dog Name Verification Results
============================================================
Total unique dog names: 250
Found in database:      248
Missing from database:  2
============================================================

⚠️  Missing dog names:
   - Unknown Dog 1
   - Test Dog
```

## PayloadCMS dog-photos Collection Schema

```typescript
{
  dogName: string          // Required: Dog name (with typeahead)
  dogId: number           // Auto-populated from dog name lookup
  displayOrder: number    // Order in carousel (0 = first)
  caption: string         // Optional: Photo caption/description
  // Upload fields handled by PayloadCMS
  file: File              // Image file (jpg, png, webp, avif)
  mimeType: string
  filesize: number
  width: number
  height: number
  // Auto-generated sizes
  sizes: {
    thumbnail: { url, width: 400, height: 400 }
    carousel: { url, width: 1200, height: 800 }
    fullsize: { url, width: 2400, height: 1600 }
  }
}
```

## Migration Workflow (Recommended)

### Step 1: Verify Dog Names

```bash
# Check for orphaned photos
pnpm tsx -e "
import { verifyDogNames } from './scripts/migration/migrate-photos';
import { getConfig } from './scripts/migration/config';
verifyDogNames(getConfig());
"
```

### Step 2: Dry Run

```bash
# Test migration without writing data
DRY_RUN=true pnpm tsx scripts/migration/migrate-photos.ts
```

### Step 3: Metadata Migration

```bash
# Migrate metadata only
pnpm tsx scripts/migration/migrate-photos.ts
```

### Step 4: Manual File Upload (if no LEGACY_PHOTOS_DIR)

1. Open PayloadCMS admin: `http://localhost:3000/admin/collections/dog-photos`
2. For each record, click "Edit"
3. Upload corresponding image file
4. PayloadCMS generates thumbnails automatically

### Step 5: Full Migration (if LEGACY_PHOTOS_DIR available)

```bash
# Set photo directory and run full migration
export LEGACY_PHOTOS_DIR=/path/to/legacy/photos
pnpm tsx scripts/migration/migrate-photos.ts
```

## Differences from Old Approach

### Old Approach (PostgreSQL)

```
MariaDB → PostgreSQL dog_photos table → Manual PayloadCMS upload → Update media IDs
```

Problems:

- Three-step process
- Placeholder media IDs
- Manual mapping required
- Separate scripts for each step

### New Approach (PayloadCMS)

```
MariaDB → PayloadCMS dog-photos collection
```

Benefits:

- Single-step migration
- Direct file uploads
- No placeholder IDs
- No mapping script needed
- Unified admin interface

## Troubleshooting

### Error: "File not found"

If using `LEGACY_PHOTOS_DIR`, ensure:

- Directory path is correct
- File names match exactly (case-sensitive)
- File permissions allow reading

### Error: "Dog name not found"

The dog must exist in PostgreSQL `dogs` table:

```sql
SELECT id, name FROM dogs WHERE name = 'Dog Name Here';
```

If missing, migrate dogs first:

```bash
pnpm tsx scripts/migration/migrate-dogs.ts
```

### Error: "PayloadCMS upload collection requires file"

PayloadCMS upload collections typically require a file. If no file is provided:

- Migration creates metadata-only record
- Upload file manually via admin panel later
- Or set `LEGACY_PHOTOS_DIR` and re-run

### Performance Issues

For large photo collections (1000+ photos):

- Use batching (built into script)
- Monitor disk space (thumbnails generated)
- Consider migrating in chunks by dog name ranges

## Post-Migration

### Verify Migration

```bash
# Check record count
curl http://localhost:3000/api/dog-photos?limit=0

# Check specific dog's photos
curl "http://localhost:3000/api/dog-photos?where[dogName][equals]=Bruno vom Rhosyn"
```

### Update Frontend

Update dog profile pages to fetch photos from PayloadCMS:

```typescript
// lib/dogs.ts
import { getPayload } from "payload";
import config from "@payload-config";

export async function getDogPhotos(dogName: string) {
  const payload = await getPayload({ config });

  const photos = await payload.find({
    collection: "dog-photos",
    where: {
      dogName: { equals: dogName },
    },
    sort: "displayOrder",
  });

  return photos.docs;
}
```

### Remove Old Infrastructure

Once migration is complete and verified:

1. Drop PostgreSQL `dog_photos` table (if it exists):

   ```sql
   DROP TABLE IF EXISTS dog_photos;
   ```

2. Remove deprecated scripts:
   - `scripts/migration/update-photo-media-ids.ts` (already deprecated)

3. Update SQL views to remove photo-related columns

## Support

For issues or questions:

- Review `DOGS_PAYLOAD_INTEGRATION.md` for architecture decisions
- Check PayloadCMS documentation: https://payloadcms.com/docs
- Inspect migration logs for detailed error messages
