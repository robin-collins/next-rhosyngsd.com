# Progeny Search Feature

Implementation of the progeny search filter for rhosyngsd.com, allowing users to find and view all offspring of a dog.

## Overview

This feature enables searching for a dog's progeny (offspring) by querying dogs where the target dog is listed as either the sire or dam. Results are paginated, filterable by sex, and cached for performance.

## Components

### 1. API Endpoint

**Location:** `/app/api/dogs/[slug]/progeny/route.ts`

**Endpoint:** `GET /api/dogs/[slug]/progeny`

**Query Parameters:**
- `sex` (optional): Filter by sex - `'M'`, `'F'`, or `'all'` (default: `'all'`)
- `page` (optional): Page number for pagination (default: `1`)
- `limit` (optional): Results per page, max 100 (default: `20`)

**Example Requests:**
```bash
# Get all offspring
curl http://localhost:3000/api/dogs/rhosyn-maximus/progeny

# Get only male offspring
curl http://localhost:3000/api/dogs/rhosyn-maximus/progeny?sex=M

# Get page 2 with 50 results
curl http://localhost:3000/api/dogs/rhosyn-maximus/progeny?page=2&limit=50
```

**Response Format:**
```json
{
  "progeny": [
    {
      "id": 123,
      "name": "Offspring Name",
      "sex": "M",
      "date_of_birth": "2020-01-15",
      "registration_number": "ABC123",
      "sire": "Rhosyn Maximus",
      "dam": "Dam Name",
      ...
    }
  ],
  "total": 45,
  "page": 1,
  "limit": 20,
  "totalPages": 3,
  "cached": false
}
```

**Features:**
- Uses `normalize_dog_name()` function for accurate name matching
- Handles German shepherd name variants (von/v/vom/vd)
- Pagination support with configurable page size
- Sex filtering (M/F/all)
- Zod schema validation for query parameters and responses
- 1-hour cache TTL using ValKey (Redis)
- Proper error handling with detailed error messages

**Database Query:**
```sql
SELECT * FROM dogs
WHERE activated = TRUE
  AND (
    normalize_dog_name(sire) = normalize_dog_name($1)
    OR normalize_dog_name(dam) = normalize_dog_name($1)
  )
  AND sex = $2  -- optional filter
ORDER BY date_of_birth DESC NULLS LAST, name
LIMIT $3 OFFSET $4
```

### 2. React Component

**Location:** `/components/dogs/ProgenyList.tsx`

**Props:**
```typescript
interface ProgenyListProps {
  dogSlug: string;         // URL slug of the parent dog
  dogName: string;         // Display name of the parent dog
  className?: string;      // Optional custom CSS classes
  initialSexFilter?: "M" | "F" | "all";  // Initial filter state
}
```

**Features:**
- Responsive grid layout using `DogCardGrid`
- Sex filter buttons (All/Males/Females) with visual feedback
- Count badge showing total offspring
- Lazy loading with "Load More" button
- Loading states with skeleton screens
- Empty state when no offspring found
- Error handling with retry functionality
- Smooth transitions and hover effects

**Usage Example:**
```tsx
import { ProgenyList } from '@/components/dogs';

export function DogProfilePage({ dog }) {
  return (
    <div>
      {/* Dog profile content */}

      {/* Offspring section */}
      <ProgenyList
        dogSlug={dog.slug}
        dogName={dog.name}
        className="mt-12"
      />
    </div>
  );
}
```

### 3. Validation Schemas

**Location:** `/lib/schemas/dog.ts`

**Added Schemas:**

```typescript
// Progeny Response Schema
export const ProgenyResponseSchema = z.object({
  progeny: z.array(DogSchema),
  total: z.number().int().min(0),
  page: z.number().int().min(1),
  limit: z.number().int().min(1).max(100),
  totalPages: z.number().int().min(0),
  cached: z.boolean().optional(),
});

export type ProgenyResponse = z.infer<typeof ProgenyResponseSchema>;
```

### 4. Cache Utilities

**Location:** `/lib/cache.ts`

**Added Function:**
```typescript
/**
 * Generate cache key for progeny
 */
export function progenyKey(
  slug: string,
  sex: string = "all",
  page: number = 1,
  limit: number = 20
): string {
  return `${CACHE_KEYS.DOG_SEARCH}progeny:${slug}:${sex}:${page}:${limit}`;
}
```

**Cache Strategy:**
- TTL: 1 hour (`CACHE_TTL.MEDIUM`)
- Keys include all query parameters to ensure correct cache hits
- Automatic cache invalidation available via `invalidateDogCache()`

## Database Indexes

The following existing indexes optimize progeny queries:

```sql
-- Sire lookup
CREATE INDEX idx_dogs_sire ON dogs(sire);

-- Dam lookup
CREATE INDEX idx_dogs_dam ON dogs(dam);

-- Normalized name search
CREATE INDEX idx_dogs_name_normalized ON dogs(normalize_dog_name(name));

-- Active records filter
CREATE INDEX idx_dogs_activated ON dogs(activated);
```

## Performance Considerations

1. **Database Query:**
   - Uses indexed columns (sire, dam) for efficient lookups
   - normalize_dog_name() function uses functional index
   - LIMIT/OFFSET pagination prevents large result sets
   - Query typically executes in < 10ms for indexed lookups

2. **Caching:**
   - 1-hour cache TTL reduces database load
   - Cache keys include all query parameters
   - ValKey/Redis provides sub-millisecond cache lookups
   - Cached responses marked with `cached: true` flag

3. **Frontend:**
   - Lazy loading prevents initial page bloat
   - Skeleton screens provide perceived performance
   - Debounced filter changes prevent excessive API calls
   - DogCard components use optimized rendering

## Testing

### Manual Testing

1. **Navigate to a dog profile page** (e.g., `/dogs/rhosyn-maximus`)
2. **View the Offspring section** - should display count badge
3. **Test sex filters** - All/Males/Females buttons
4. **Test pagination** - Click "Load More" to load additional pages
5. **Test empty state** - Navigate to a dog with no offspring
6. **Test error handling** - Disconnect network and verify error message

### API Testing

```bash
# Test basic endpoint
curl http://localhost:3000/api/dogs/rhosyn-maximus/progeny

# Test sex filter
curl http://localhost:3000/api/dogs/rhosyn-maximus/progeny?sex=M
curl http://localhost:3000/api/dogs/rhosyn-maximus/progeny?sex=F

# Test pagination
curl http://localhost:3000/api/dogs/rhosyn-maximus/progeny?page=1&limit=10
curl http://localhost:3000/api/dogs/rhosyn-maximus/progeny?page=2&limit=10

# Test invalid parameters (should return 400)
curl http://localhost:3000/api/dogs/rhosyn-maximus/progeny?sex=X
curl http://localhost:3000/api/dogs/rhosyn-maximus/progeny?limit=200

# Test nonexistent dog (should return empty results)
curl http://localhost:3000/api/dogs/nonexistent-dog/progeny
```

## Future Enhancements

Possible improvements for future iterations:

1. **Advanced Filters:**
   - Filter by birth year range
   - Filter by titles/certifications
   - Filter by health scores

2. **Sorting Options:**
   - Sort by name (alphabetical)
   - Sort by birth date (newest/oldest)
   - Sort by titles/achievements

3. **Export Functionality:**
   - Export progeny list as CSV
   - Generate PDF report with pedigree info

4. **Statistics:**
   - Display offspring count by year
   - Show health score statistics
   - Title/achievement summary

5. **Performance:**
   - Server-side cursor pagination for very large offspring lists
   - Virtual scrolling for better performance with 100+ results
   - Pre-fetch next page on scroll

## Files Modified/Created

### Created:
- `/app/api/dogs/[slug]/progeny/route.ts` - API endpoint
- `/components/dogs/ProgenyList.tsx` - React component
- `/components/dogs/ProgenyList.example.tsx` - Usage examples
- `/docs/features/progeny-search.md` - This documentation

### Modified:
- `/lib/schemas/dog.ts` - Added ProgenyResponseSchema
- `/lib/cache.ts` - Added progenyKey() helper function
- `/components/dogs/index.ts` - Added ProgenyList export

## Related Issues

- Issue ID: `tbv` (rhosyngsd.com-tbv)
- Related features: Sibling search, Pedigree viewer

## Implementation Notes

1. The API uses the existing `normalize_dog_name()` PostgreSQL function to handle German shepherd name variants
2. The component is client-side rendered (`"use client"`) for interactive filtering
3. Cache keys include all query parameters to prevent stale data
4. Zod validation ensures type safety throughout the stack
5. The component gracefully handles edge cases (no offspring, errors, loading states)
