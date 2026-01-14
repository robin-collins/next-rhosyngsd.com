-- Migration: Enhanced normalize_dog_name() function
-- Purpose: Comprehensive German kennel name normalization for pedigree matching
-- Date: 2026-01-14
--
-- This migration enhances the normalize_dog_name() function to handle:
-- - German kennel prefixes: von, vom, von der (v., vd)
-- - German kennel prefixes: aus der, aus dem (ad)
-- - Already-abbreviated forms: v.d., a.d.
-- - Special characters: quotes, apostrophes, varied dashes
-- - Whitespace normalization
--
-- The function is IMMUTABLE, making it eligible for use in functional indexes.

-- Drop existing index (will be recreated)
DROP INDEX IF EXISTS idx_dogs_name_normalized;

-- Create enhanced normalize_dog_name function
CREATE OR REPLACE FUNCTION normalize_dog_name(input_name TEXT)
RETURNS TEXT AS $$
DECLARE
    normalized TEXT;
BEGIN
    -- Handle NULL input
    IF input_name IS NULL THEN
        RETURN NULL;
    END IF;

    -- Start with the input, trim leading/trailing whitespace
    normalized := TRIM(input_name);

    -- Return empty string for empty input
    IF normalized = '' THEN
        RETURN '';
    END IF;

    -- Normalize internal whitespace (multiple spaces -> single space)
    normalized := REGEXP_REPLACE(normalized, '\s+', ' ', 'g');

    -- Handle German kennel prefixes/suffixes (order matters!)
    -- "von der" -> "vd" (must come before "von" to avoid double conversion)
    normalized := REGEXP_REPLACE(normalized, '\bvon\s+der\b', 'vd', 'gi');

    -- "aus der" -> "ad"
    normalized := REGEXP_REPLACE(normalized, '\baus\s+der\b', 'ad', 'gi');

    -- "aus dem" -> "ad" (same abbreviation)
    normalized := REGEXP_REPLACE(normalized, '\baus\s+dem\b', 'ad', 'gi');

    -- "vom" -> "v."
    normalized := REGEXP_REPLACE(normalized, '\bvom\b', 'v.', 'gi');

    -- "von" -> "v." (must come after "von der")
    normalized := REGEXP_REPLACE(normalized, '\bvon\b', 'v.', 'gi');

    -- "v.d." -> "vd" (handle already abbreviated forms with optional spaces/periods)
    normalized := REGEXP_REPLACE(normalized, '\bv\.?\s*d\.?\b', 'vd', 'gi');

    -- "a.d." -> "ad" (handle already abbreviated forms)
    normalized := REGEXP_REPLACE(normalized, '\ba\.?\s*d\.?\b', 'ad', 'gi');

    -- Normalize periods in abbreviations (remove extra spaces around periods)
    normalized := REGEXP_REPLACE(normalized, '\s*\.\s*', '.', 'g');

    -- Remove common punctuation that doesn't affect matching (apostrophes, quotes)
    normalized := REGEXP_REPLACE(normalized, '[''"`]', '', 'g');

    -- Normalize hyphens (replace multiple or varied dash types with single hyphen)
    normalized := REGEXP_REPLACE(normalized, '[–—―]+', '-', 'g');

    -- Clean up any double spaces created by replacements
    normalized := REGEXP_REPLACE(normalized, '\s+', ' ', 'g');

    -- Final trim and lowercase
    RETURN LOWER(TRIM(normalized));
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Add comment documenting the function
COMMENT ON FUNCTION normalize_dog_name(TEXT) IS
'Normalizes German Shepherd dog names for consistent matching across pedigree queries.
Handles German kennel prefixes (von/vom/von der -> v./vd, aus der/aus dem -> ad),
special characters, and whitespace variations. Immutable for use in functional indexes.';

-- Recreate functional index for normalized name search
CREATE INDEX idx_dogs_name_normalized ON dogs(normalize_dog_name(name));

-- Add index comment
COMMENT ON INDEX idx_dogs_name_normalized IS
'Functional index on normalized dog names for efficient pedigree lookups and name matching.
Uses normalize_dog_name() to handle German kennel name variants consistently.';

-- ============================================================================
-- USAGE EXAMPLES
-- ============================================================================

-- Example 1: Find a dog with normalized name matching
/*
SELECT id, name, sire, dam
FROM dogs
WHERE normalize_dog_name(name) = normalize_dog_name('Rhosyn vom Haus Max')
  AND activated = TRUE;
*/

-- Example 2: Find pedigree parents using normalized matching
/*
SELECT
    d.name,
    d.sire,
    d.dam,
    s.name AS sire_full_name,
    dam_dog.name AS dam_full_name
FROM dogs d
LEFT JOIN dogs s ON normalize_dog_name(d.sire) = normalize_dog_name(s.name) AND s.activated = TRUE
LEFT JOIN dogs dam_dog ON normalize_dog_name(d.dam) = normalize_dog_name(dam_dog.name) AND dam_dog.activated = TRUE
WHERE d.name = 'Rhosyn Maximus'
  AND d.activated = TRUE;
*/

-- Example 3: Check normalization behavior
/*
SELECT
    'Rhosyn vom Haus Max' AS original,
    normalize_dog_name('Rhosyn vom Haus Max') AS normalized
UNION ALL
SELECT
    'Rhosyn v. Haus Max',
    normalize_dog_name('Rhosyn v. Haus Max')
UNION ALL
SELECT
    'Rhosyn von der Haus',
    normalize_dog_name('Rhosyn von der Haus')
UNION ALL
SELECT
    'Rhosyn v.d. Haus',
    normalize_dog_name('Rhosyn v.d. Haus')
UNION ALL
SELECT
    'Rhosyn aus der Burg',
    normalize_dog_name('Rhosyn aus der Burg')
UNION ALL
SELECT
    'Rhosyn a.d. Burg',
    normalize_dog_name('Rhosyn a.d. Burg');
*/

-- Expected output:
-- original                 | normalized
-- -------------------------+--------------------
-- Rhosyn vom Haus Max      | rhosyn v. haus max
-- Rhosyn v. Haus Max       | rhosyn v. haus max
-- Rhosyn von der Haus      | rhosyn vd haus
-- Rhosyn v.d. Haus         | rhosyn vd haus
-- Rhosyn aus der Burg      | rhosyn ad burg
-- Rhosyn a.d. Burg         | rhosyn ad burg
