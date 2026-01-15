-- ============================================================================
-- Migration: Deprecate dog_photos table
-- Date: 2026-01-15
-- Description: Photos moved to PayloadCMS dog-photos collection
-- See: DOGS_PAYLOAD_INTEGRATION.md and DOG_PHOTOS_INTEGRATION.md
-- ============================================================================

-- This migration removes the dog_photos table from PostgreSQL as photos
-- are now managed through PayloadCMS dog-photos collection.
--
-- Background:
-- - Photos were previously stored in PostgreSQL with references to PayloadCMS media
-- - New approach: PayloadCMS manages photos directly with dog name linking
-- - Benefits: Unified admin UI, better image management, automatic optimization
--
-- Documentation:
-- - DOGS_PAYLOAD_INTEGRATION.md - Overall integration strategy (Option B selected)
-- - DOG_PHOTOS_INTEGRATION.md - Complete implementation details
-- - collections/DogPhotos.ts - PayloadCMS dog-photos collection definition
-- - lib/dog-photos.ts - Helper functions for fetching photos

-- ============================================================================
-- Drop trigger first (depends on table)
-- ============================================================================

DROP TRIGGER IF EXISTS update_dog_photos_updated_at ON dog_photos;

-- ============================================================================
-- Drop indexes (PostgreSQL automatically drops them with table, but explicit is safer)
-- ============================================================================

DROP INDEX IF EXISTS idx_dog_photos_name;
DROP INDEX IF EXISTS idx_dog_photos_active;

-- ============================================================================
-- Drop the table
-- ============================================================================

DROP TABLE IF EXISTS dog_photos;

-- ============================================================================
-- Rollback Instructions (run manually if needed)
-- ============================================================================

-- To restore the table structure (without data), see:
-- reference/schema.sql (lines 230-247, currently commented)
--
-- Note: This migration is one-way by design. Photos should not be moved
-- back to PostgreSQL once they are in PayloadCMS. If rollback is needed,
-- you must:
-- 1. Recreate the table from schema.sql
-- 2. Export photos from PayloadCMS
-- 3. Insert photo records into dog_photos table
-- 4. Recreate indexes and trigger
--
-- Rollback SQL (for reference only, adjust as needed):
/*
CREATE TABLE dog_photos (
    id SERIAL PRIMARY KEY,
    dog_name VARCHAR(200) NOT NULL,
    payload_media_id INTEGER NOT NULL,
    description TEXT,
    photo_class VARCHAR(20) NOT NULL DEFAULT 'Dogs' CHECK (photo_class IN ('Content', 'Dogs')),
    display_order INTEGER NOT NULL DEFAULT 0,
    activated BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_dog_photos_name ON dog_photos(dog_name);
CREATE INDEX idx_dog_photos_active ON dog_photos(dog_name, activated) WHERE activated = TRUE;

CREATE TRIGGER update_dog_photos_updated_at
    BEFORE UPDATE ON dog_photos
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
*/

-- ============================================================================
-- Verification
-- ============================================================================

-- After running this migration, verify the table is gone:
-- \dt dog_photos
-- Expected: "Did not find any relation named "dog_photos"."

-- Verify photos are accessible via PayloadCMS:
-- SELECT COUNT(*) FROM payload.dog_photos;
-- (Adjust based on actual PayloadCMS schema structure)
