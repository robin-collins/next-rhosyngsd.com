# Photo Migration Update - 2026-01-15

## Summary

The photo migration script has been **completely rewritten** to use PayloadCMS API instead of PostgreSQL direct inserts. This aligns with the architectural decision documented in `DOGS_PAYLOAD_INTEGRATION.md` (Option B: Hybrid Approach).

## What Changed

### Before (Old Approach)

```
MariaDB → PostgreSQL dog_photos table (with placeholder IDs)
       → Manual PayloadCMS upload
       → Run update-photo-media-ids.ts to map IDs
```

**Problems:**

- Three-step process
- Required placeholder media IDs (negative numbers)
- Manual mapping between old and new IDs
- Separate `dog_photos` PostgreSQL table
- Complex update script needed

### After (New Approach)

```
MariaDB → PayloadCMS dog-photos collection (direct upload)
```

**Benefits:**

- Single-step migration
- Direct file uploads (if files available)
- No placeholder IDs
- No mapping script needed
- Unified admin interface

## Files Modified

### 1. `/scripts/migration/migrate-photos.ts` - REWRITTEN

**Key Changes:**

- Imports PayloadCMS instead of PostgreSQL client
- Uses `payload.create()` instead of SQL INSERT
- Supports two modes:
  - Metadata only (no files)
  - Full migration with files (if `LEGACY_PHOTOS_DIR` set)
- Removed batch INSERT logic (PayloadCMS handles this)
- Added file path resolution and existence checks
- Added dog name verification function

**New Functions:**

- `migratePhotos(config)` - Main migration (now uses PayloadCMS)
- `exportPhotoFileMapping(config, outputPath)` - Export reference file
- `verifyDogNames(config)` - Verify dog names exist (NEW)

**Environment Variables:**

- `LEGACY_PHOTOS_DIR` - Optional path to legacy photo files

### 2. `/scripts/migration/update-photo-media-ids.ts` - DEPRECATED

**Status:** Kept for historical reference but marked as deprecated

**Why Deprecated:**

- No longer needed with PayloadCMS approach
- Photos are uploaded directly without placeholder IDs
- Running this script will display an error message and exit

### 3. `/scripts/migration/README.md` - UPDATED

**Changes:**

- Updated overview to mention PayloadCMS upload collection
- Rewrote Step 3 (Migrate Photos) with new instructions
- Rewrote Photo Upload Process section
- Added reference to PHOTO_MIGRATION.md
- Updated file structure to show deprecated script
- Updated post-migration checklist

### 4. `/scripts/migration/index.ts` - UPDATED

**Changes:**

- Updated "Next Steps" message to reference PayloadCMS admin
- Added conditional message for manual file upload
- Removed references to placeholder ID updates

### 5. `/scripts/migration/PHOTO_MIGRATION.md` - NEW

**Content:**

- Comprehensive guide to photo migration
- Two migration modes explained in detail
- Configuration and environment variables
- Utility scripts documentation
- PayloadCMS collection schema reference
- Step-by-step workflow
- Troubleshooting section
- Comparison with old approach

## Usage

### Quick Start

```bash
# Metadata only (upload files manually later)
pnpm tsx scripts/migration/index.ts --photos

# Full migration with files
export LEGACY_PHOTOS_DIR=/path/to/legacy/photos
pnpm tsx scripts/migration/index.ts --photos
```

### Detailed Guide

See [PHOTO_MIGRATION.md](./PHOTO_MIGRATION.md) for complete instructions.

## Migration Modes

### Mode 1: Metadata Only

**When to use:**

- Legacy photo files not accessible
- Files need cleanup/processing first
- Small number of photos (easier to upload manually)

**Workflow:**

1. Run migration script (creates PayloadCMS records)
2. Open PayloadCMS admin panel
3. Edit each record and upload corresponding file
4. PayloadCMS generates thumbnails automatically

### Mode 2: Full Migration

**When to use:**

- Legacy photo files are organized and accessible
- Large number of photos (automated upload faster)
- Files are ready for production use

**Workflow:**

1. Set `LEGACY_PHOTOS_DIR` environment variable
2. Run migration script (uploads files during migration)
3. Verify in PayloadCMS admin panel

## Technical Details

### PayloadCMS Integration

The script now:

1. Initializes PayloadCMS: `getPayload({ config })`
2. Creates upload collection records: `payload.create({ collection: 'dog-photos', data, filePath })`
3. PayloadCMS automatically handles:
   - File storage in `uploads/dogs/`
   - Thumbnail generation (400x400)
   - Carousel size (1200x800)
   - Fullsize (2400x1600)
   - MIME type validation
   - Metadata extraction

### dog-photos Collection Schema

```typescript
{
  dogName: string          // Required, with typeahead
  dogId: number           // Auto-populated via beforeChange hook
  displayOrder: number    // Carousel order (0-indexed)
  caption: string         // Optional description
  // Upload fields (handled by PayloadCMS)
  file: File
  mimeType: string
  filesize: number
  width: number
  height: number
  sizes: {
    thumbnail: { url, width: 400, height: 400 }
    carousel: { url, width: 1200, height: 800 }
    fullsize: { url, width: 2400, height: 1600 }
  }
}
```

### Error Handling

The script handles:

- Missing dog names (skips photo with warning)
- Missing files (creates metadata-only record)
- Dog name not found in database (skips with error)
- File read/upload errors (continues with `--continue-on-error`)

## Breaking Changes

### For Existing Migrations

If you've already run the old photo migration script:

1. **Check for dog_photos table:**

   ```sql
   SELECT COUNT(*) FROM dog_photos;
   ```

2. **If records exist:**
   - Option A: Delete and re-migrate with new script
   - Option B: Keep existing data (but no PayloadCMS integration)

3. **Delete old records (if re-migrating):**

   ```sql
   DROP TABLE IF EXISTS dog_photos;
   ```

4. **Run new migration:**
   ```bash
   pnpm tsx scripts/migration/index.ts --photos
   ```

### For Database Schema

The `dog_photos` PostgreSQL table is **no longer needed** with this approach:

- Photos are stored in PayloadCMS collections table
- Files are stored in `uploads/dogs/` directory
- No need for separate PostgreSQL table

**To remove (after migration verified):**

```sql
DROP TABLE IF EXISTS dog_photos;
```

## Testing

### Verify Migration

```bash
# Check PayloadCMS records
curl http://localhost:3000/api/dog-photos?limit=0

# Check specific dog's photos
curl "http://localhost:3000/api/dog-photos?where[dogName][equals]=Bruno vom Rhosyn"

# View in admin panel
open http://localhost:3000/admin/collections/dog-photos
```

### Run Validation

```bash
pnpm tsx scripts/migration/index.ts --validate
```

## Documentation Updates

All documentation has been updated to reflect the new approach:

- `README.md` - Main migration guide
- `PHOTO_MIGRATION.md` - Detailed photo migration guide (NEW)
- `DOGS_PAYLOAD_INTEGRATION.md` - Architecture decisions (already existed)
- `update-photo-media-ids.ts` - Deprecated notice

## Next Steps

1. **Test the migration:**

   ```bash
   DRY_RUN=true pnpm tsx scripts/migration/index.ts --photos
   ```

2. **Run actual migration:**

   ```bash
   # With files
   export LEGACY_PHOTOS_DIR=/path/to/photos
   pnpm tsx scripts/migration/index.ts --photos

   # OR without files
   pnpm tsx scripts/migration/index.ts --photos
   ```

3. **Verify in PayloadCMS:**
   - Open admin panel
   - Check photo records
   - Test photo display on dog profile pages

4. **Update frontend code:**
   - Use PayloadCMS API to fetch photos
   - Display carousel with optimized sizes
   - See examples in PHOTO_MIGRATION.md

## Support

For questions or issues:

- Review `PHOTO_MIGRATION.md` for detailed instructions
- Check `DOGS_PAYLOAD_INTEGRATION.md` for architecture context
- Inspect error messages for specific issues
- Test with `--dry-run` first

## Rollback Plan

If issues arise:

1. **Stop migration:**

   ```bash
   # Ctrl+C to stop running script
   ```

2. **Delete PayloadCMS records:**

   ```bash
   # Via PayloadCMS API or admin panel
   # Or database: DELETE FROM payload_dog_photos;
   ```

3. **Revert to old script:**

   ```bash
   # Checkout previous version from git
   git checkout HEAD~1 scripts/migration/migrate-photos.ts
   ```

4. **Report issue:**
   - Document error messages
   - Check logs
   - Review environment variables
