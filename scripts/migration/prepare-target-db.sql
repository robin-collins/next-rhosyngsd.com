-- Prepare Target Database for Migration
--
-- This script adds necessary constraints and indexes for the migration process.
-- Run this before executing the migration scripts.
--
-- Usage:
--   psql -U postgres -d rhosyngsd -f scripts/migration/prepare-target-db.sql

-- Ensure pg_trgm extension is available
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Add unique constraint on dog name for upsert operations
-- This allows ON CONFLICT(name) in the migration script
ALTER TABLE dogs ADD CONSTRAINT dogs_name_unique UNIQUE (name);

-- Add unique constraint on dog_photos for upsert operations
-- This prevents duplicate photos for the same dog with the same media ID
ALTER TABLE dog_photos ADD CONSTRAINT dog_photos_dog_media_unique UNIQUE (dog_name, payload_media_id);

-- Verify constraints
\echo 'Constraints added successfully.'
\echo 'Verifying constraints...'
SELECT
    conname AS constraint_name,
    conrelid::regclass AS table_name,
    contype AS constraint_type
FROM pg_constraint
WHERE conrelid IN ('dogs'::regclass, 'dog_photos'::regclass)
  AND contype = 'u'
ORDER BY table_name, constraint_name;
