/**
 * DEPRECATED: Update Photo Media IDs Script
 *
 * This script is NO LONGER NEEDED as of the PayloadCMS migration approach.
 *
 * PREVIOUS APPROACH (PostgreSQL):
 * - Created placeholder records in dog_photos table with negative media IDs
 * - Uploaded images separately to PayloadCMS
 * - Used this script to update the placeholder IDs with real PayloadCMS media IDs
 *
 * NEW APPROACH (PayloadCMS):
 * - Photos are directly uploaded to PayloadCMS dog-photos collection
 * - No intermediate PostgreSQL table (dog_photos table removed)
 * - No placeholder IDs or mapping needed
 * - Files are uploaded during migration or via admin panel
 *
 * MIGRATION PATH:
 * Use the updated `migrate-photos.ts` script which:
 * 1. Reads from legacy MariaDB dogsPhoto table
 * 2. Creates records directly in PayloadCMS dog-photos collection
 * 3. Optionally uploads files if LEGACY_PHOTOS_DIR is set
 *
 * See: scripts/migration/migrate-photos.ts
 *
 * This file is kept for historical reference only.
 */

console.log(`
❌ This script is DEPRECATED and no longer needed.

The photo migration process has been updated to use PayloadCMS directly.

Use the updated script instead:
  pnpm tsx scripts/migration/migrate-photos.ts

For more information, see:
  DOGS_PAYLOAD_INTEGRATION.md
`);

process.exit(1);
