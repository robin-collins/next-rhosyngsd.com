-- PostgreSQL Schema for rhosyngsd.com
-- Migrated from MariaDB legacy database
--
-- Note: PayloadCMS manages its own tables for:
--   - Users (admin authentication)
--   - Media (images with watermarking)
--   - Articles (breed articles, about rhosyn, news)
--   - FAQ (categories and entries)
--   - Encyclopedia (glossary terms)
--   - For Sale (listings)
--   - Legal Pages (terms, privacy, cookies)
--
-- This schema covers dog-specific data and site operations.

-- ============================================================================
-- DOGS TABLE
-- Primary table for all animal records (~53,000 entries)
-- Combines legacy dogsInfo + dogsAddInfo tables
-- ============================================================================

CREATE TABLE dogs (
    id SERIAL PRIMARY KEY,

    -- Core Identity
    name VARCHAR(200) NOT NULL,
    sex CHAR(1) CHECK (sex IN ('M', 'F')),
    date_of_birth DATE,
    registration_number VARCHAR(50),

    -- Lineage (name-based references matching legacy system)
    sire VARCHAR(200),
    dam VARCHAR(200),

    -- Titles & Achievements
    titles VARCHAR(100),
    obedience VARCHAR(50),
    grade VARCHAR(50),                    -- 'Gd' in legacy: Ex, VG, G, etc.
    classification VARCHAR(50),
    certifications VARCHAR(100),

    -- Health Scores
    hip_score VARCHAR(50),
    elbow_score VARCHAR(50),
    hneg VARCHAR(50),                     -- Haemophilia negative status

    -- Physical Characteristics
    colour TEXT,
    height TEXT,
    eye_colour TEXT,

    -- Ownership & Origin
    owner TEXT,
    breeder TEXT,
    imported TEXT,
    microchip_tattoo TEXT,

    -- Critique & Evaluation (free-form text)
    survey_critique TEXT,
    surveyor TEXT,
    faults_virtues TEXT,
    breeding_advice TEXT,                 -- Publicly displayed
    linebreeding TEXT,                    -- Pre-calculated linebreeding info
    show_results TEXT,                    -- Free-form show results

    -- Featured Listing Flags
    is_stud_dog BOOLEAN NOT NULL DEFAULT FALSE,
    is_female BOOLEAN NOT NULL DEFAULT FALSE,
    is_upcoming BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INTEGER NOT NULL DEFAULT 100,

    -- Record Status
    activated BOOLEAN NOT NULL DEFAULT TRUE,  -- FALSE = soft deleted

    -- Timestamps
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Name lookup (primary search and pedigree joins)
CREATE INDEX idx_dogs_name ON dogs(name);
CREATE INDEX idx_dogs_name_lower ON dogs(LOWER(name));

-- Pedigree traversal indexes
CREATE INDEX idx_dogs_sire ON dogs(sire);
CREATE INDEX idx_dogs_dam ON dogs(dam);

-- Featured listings
CREATE INDEX idx_dogs_stud ON dogs(is_stud_dog) WHERE is_stud_dog = TRUE AND activated = TRUE;
CREATE INDEX idx_dogs_female ON dogs(is_female) WHERE is_female = TRUE AND activated = TRUE;
CREATE INDEX idx_dogs_upcoming ON dogs(is_upcoming) WHERE is_upcoming = TRUE AND activated = TRUE;

-- Excellent graded Rhosyn dogs
CREATE INDEX idx_dogs_excellent ON dogs(grade) WHERE grade = 'Ex' AND name LIKE 'Rhosyn%' AND activated = TRUE;

-- Active records only
CREATE INDEX idx_dogs_activated ON dogs(activated);

-- Search optimization (for partial name matching using trigrams)
CREATE INDEX idx_dogs_name_trgm ON dogs USING gin (name gin_trgm_ops);

-- ============================================================================
-- FUZZY NAME SEARCH QUERY PATTERNS (pg_trgm)
-- ============================================================================
--
-- The pg_trgm extension provides trigram-based fuzzy matching for handling:
-- - Typos and misspellings
-- - Partial name matches
-- - Similar-sounding names
--
-- EXAMPLE 1: Basic fuzzy search with similarity threshold
-- Find dogs with names similar to 'Rhosyn Maximus' (handles typos)
/*
SELECT
    name,
    similarity(name, 'Rhosyn Maximus') AS score
FROM dogs
WHERE activated = TRUE
  AND name % 'Rhosyn Maximus'  -- % operator uses trigram similarity
ORDER BY score DESC
LIMIT 20;
*/
--
-- EXAMPLE 2: Ranked results with adjustable threshold
-- Similarity scores range from 0 (no match) to 1 (exact match)
-- Default threshold is 0.3, can be adjusted with set_limit()
/*
SELECT
    id,
    name,
    sex,
    date_of_birth,
    registration_number,
    similarity(name, 'Rosin Maximus') AS similarity_score
FROM dogs
WHERE activated = TRUE
  AND similarity(name, 'Rosin Maximus') > 0.3
ORDER BY similarity_score DESC, name
LIMIT 10;
*/
--
-- EXAMPLE 3: Combined with other filters (e.g., stud dogs only)
/*
SELECT
    id,
    name,
    sex,
    titles,
    hip_score,
    elbow_score,
    similarity(name, 'Rhosyn') AS score
FROM dogs
WHERE activated = TRUE
  AND is_stud_dog = TRUE
  AND name % 'Rhosyn'
ORDER BY score DESC, display_order
LIMIT 5;
*/
--
-- EXAMPLE 4: Multi-field fuzzy search (name OR sire OR dam)
/*
WITH search_term AS (SELECT 'Qanto Arminius'::TEXT AS term)
SELECT
    d.id,
    d.name,
    d.sire,
    d.dam,
    GREATEST(
        similarity(d.name, s.term),
        COALESCE(similarity(d.sire, s.term), 0),
        COALESCE(similarity(d.dam, s.term), 0)
    ) AS best_score
FROM dogs d, search_term s
WHERE d.activated = TRUE
  AND (
    d.name % s.term
    OR d.sire % s.term
    OR d.dam % s.term
  )
ORDER BY best_score DESC
LIMIT 20;
*/
--
-- EXAMPLE 5: Fuzzy search with word similarity (for partial matches)
-- word_similarity() is better for prefix matching
/*
SELECT
    name,
    word_similarity('Rhos', name) AS prefix_score
FROM dogs
WHERE activated = TRUE
  AND name %> 'Rhos'  -- word similarity operator
ORDER BY prefix_score DESC
LIMIT 15;
*/
--
-- EXAMPLE 6: Adjust similarity threshold at runtime
-- Lower threshold (0.1-0.3) = more fuzzy, more results
-- Higher threshold (0.5-0.8) = stricter, fewer results
/*
SELECT set_limit(0.2);  -- Set threshold to 0.2 for this session

SELECT
    name,
    similarity(name, 'Rhosyn') AS score
FROM dogs
WHERE activated = TRUE
  AND name % 'Rhosyn'
ORDER BY score DESC;
*/
--
-- PERFORMANCE NOTE:
-- The GIN index (idx_dogs_name_trgm) significantly speeds up % and similarity()
-- queries. Without the index, full table scans would be required.
--
-- For best performance:
-- 1. Use the % operator in WHERE clause to leverage the index
-- 2. Calculate similarity() in SELECT for ranking
-- 3. Apply other filters (activated, is_stud_dog) to narrow results
-- 4. Limit results to reasonable page sizes (10-50 rows)
--

-- ============================================================================
-- DOG PHOTOS TABLE
-- Photos linked to dogs by name (PayloadCMS stores the actual files)
-- ============================================================================

CREATE TABLE dog_photos (
    id SERIAL PRIMARY KEY,

    dog_name VARCHAR(200) NOT NULL,
    payload_media_id INTEGER NOT NULL,    -- Reference to PayloadCMS media
    description TEXT,
    photo_class VARCHAR(20) NOT NULL DEFAULT 'Dogs' CHECK (photo_class IN ('Content', 'Dogs')),
    display_order INTEGER NOT NULL DEFAULT 0,

    activated BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_dog_photos_name ON dog_photos(dog_name);
CREATE INDEX idx_dog_photos_active ON dog_photos(dog_name, activated) WHERE activated = TRUE;

-- ============================================================================
-- NEWSLETTER SUBSCRIBERS
-- Local subscriber storage for SMTP-based newsletter
-- ============================================================================

CREATE TABLE newsletter_subscribers (
    id SERIAL PRIMARY KEY,

    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(255),

    -- Confirmation workflow
    confirmation_token VARCHAR(64),
    confirmation_expires TIMESTAMPTZ,
    confirmed_at TIMESTAMPTZ,

    subscribed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    unsubscribed_at TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT FALSE,  -- Default FALSE until confirmed

    -- For tracking
    ip_address INET,
    user_agent TEXT
);

CREATE INDEX idx_newsletter_active ON newsletter_subscribers(is_active) WHERE is_active = TRUE;
CREATE INDEX idx_newsletter_email ON newsletter_subscribers(LOWER(email));
CREATE INDEX idx_newsletter_confirmation ON newsletter_subscribers(confirmation_token) WHERE confirmation_token IS NOT NULL;

-- ============================================================================
-- EMAIL VERIFICATION
-- 6-digit verification codes for contact form
-- ============================================================================

CREATE TABLE email_verifications (
    id SERIAL PRIMARY KEY,

    -- Verification
    email VARCHAR(255) NOT NULL,
    code CHAR(6) NOT NULL,
    verified BOOLEAN NOT NULL DEFAULT FALSE,

    -- Contact form data (stored until verified)
    contact_name VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(50),
    contact_message TEXT NOT NULL,

    -- Rate limiting & security
    ip_address INET NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,

    -- Timing
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    verified_at TIMESTAMPTZ
);

CREATE INDEX idx_email_verification_lookup ON email_verifications(email, code) WHERE verified = FALSE;
CREATE INDEX idx_email_verification_cleanup ON email_verifications(expires_at) WHERE verified = FALSE;
CREATE INDEX idx_email_verification_rate_limit ON email_verifications(ip_address, created_at);

-- ============================================================================
-- SLIDESHOW CONFIGURATION
-- Front page slideshow settings (photos managed in PayloadCMS)
-- ============================================================================

CREATE TABLE slideshows (
    id SERIAL PRIMARY KEY,

    name VARCHAR(250) NOT NULL,
    description TEXT,
    is_frontpage BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE slideshow_photos (
    id SERIAL PRIMARY KEY,

    slideshow_id INTEGER NOT NULL REFERENCES slideshows(id) ON DELETE CASCADE,
    payload_media_id INTEGER NOT NULL,    -- Reference to PayloadCMS media
    display_order INTEGER NOT NULL DEFAULT 0,
    caption TEXT
);

CREATE INDEX idx_slideshow_photos_order ON slideshow_photos(slideshow_id, display_order);

-- ============================================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================================

-- Active dogs view - All activated dogs with core display fields
CREATE VIEW active_dogs AS
SELECT
    id AS dog_id,
    name,
    sire,
    dam,
    sex,
    date_of_birth AS dob,
    registration_number,
    titles,
    obedience,
    grade,
    classification,
    hip_score,
    elbow_score,
    hneg,
    colour,
    owner,
    breeder,
    is_stud_dog,
    is_female,
    is_upcoming,
    display_order,
    created_at,
    updated_at
FROM dogs
WHERE activated = TRUE;

-- Stud dogs listing - Featured stud dogs with display details
CREATE VIEW stud_dogs AS
SELECT
    id AS dog_id,
    name,
    sire,
    dam,
    sex,
    date_of_birth AS dob,
    registration_number,
    titles,
    obedience,
    grade,
    classification,
    hip_score,
    elbow_score,
    hneg,
    colour,
    height,
    eye_colour,
    owner,
    breeder,
    breeding_advice,
    show_results,
    display_order,
    -- Photo reference info
    (SELECT COUNT(*) FROM dog_photos dp WHERE dp.dog_name = dogs.name AND dp.activated = TRUE) AS photo_count,
    (SELECT payload_media_id FROM dog_photos dp WHERE dp.dog_name = dogs.name AND dp.activated = TRUE ORDER BY dp.display_order LIMIT 1) AS primary_photo_id
FROM dogs
WHERE activated = TRUE
  AND is_stud_dog = TRUE
ORDER BY display_order, name;

-- Breeding females listing - Featured breeding females with display details
CREATE VIEW breeding_females AS
SELECT
    id AS dog_id,
    name,
    sire,
    dam,
    sex,
    date_of_birth AS dob,
    registration_number,
    titles,
    obedience,
    grade,
    classification,
    hip_score,
    elbow_score,
    hneg,
    colour,
    height,
    eye_colour,
    owner,
    breeder,
    breeding_advice,
    show_results,
    display_order,
    -- Photo reference info
    (SELECT COUNT(*) FROM dog_photos dp WHERE dp.dog_name = dogs.name AND dp.activated = TRUE) AS photo_count,
    (SELECT payload_media_id FROM dog_photos dp WHERE dp.dog_name = dogs.name AND dp.activated = TRUE ORDER BY dp.display_order LIMIT 1) AS primary_photo_id
FROM dogs
WHERE activated = TRUE
  AND is_female = TRUE
ORDER BY display_order, name;

-- Excellent graded Rhosyn dogs - Dogs with excellent grade from Rhosyn kennel
CREATE VIEW excellent_dogs AS
SELECT
    id AS dog_id,
    name,
    sire,
    dam,
    sex,
    date_of_birth AS dob,
    registration_number,
    titles,
    obedience,
    grade,
    classification,
    hip_score,
    elbow_score,
    hneg,
    colour,
    owner,
    breeder,
    show_results,
    survey_critique,
    surveyor,
    display_order,
    -- Photo reference info
    (SELECT COUNT(*) FROM dog_photos dp WHERE dp.dog_name = dogs.name AND dp.activated = TRUE) AS photo_count,
    (SELECT payload_media_id FROM dog_photos dp WHERE dp.dog_name = dogs.name AND dp.activated = TRUE ORDER BY dp.display_order LIMIT 1) AS primary_photo_id
FROM dogs
WHERE activated = TRUE
  AND grade = 'Ex'
  AND name LIKE 'Rhosyn%'
ORDER BY name;

-- Upcoming dogs listing - Upcoming litters and featured dogs
CREATE VIEW upcoming_dogs AS
SELECT
    id AS dog_id,
    name,
    sire,
    dam,
    sex,
    date_of_birth AS dob,
    registration_number,
    titles,
    grade,
    colour,
    owner,
    breeder,
    breeding_advice,
    display_order,
    -- Photo reference info
    (SELECT COUNT(*) FROM dog_photos dp WHERE dp.dog_name = dogs.name AND dp.activated = TRUE) AS photo_count,
    (SELECT payload_media_id FROM dog_photos dp WHERE dp.dog_name = dogs.name AND dp.activated = TRUE ORDER BY dp.display_order LIMIT 1) AS primary_photo_id
FROM dogs
WHERE activated = TRUE
  AND is_upcoming = TRUE
ORDER BY display_order, date_of_birth DESC NULLS LAST, name;

-- ============================================================================
-- FUNCTIONS FOR PEDIGREE QUERIES
-- ============================================================================

-- Function to normalize dog names for search
CREATE OR REPLACE FUNCTION normalize_dog_name(input_name TEXT)
RETURNS TEXT AS $$
BEGIN
    RETURN LOWER(
        REGEXP_REPLACE(
            REGEXP_REPLACE(
                REGEXP_REPLACE(
                    REGEXP_REPLACE(input_name, '\s+', ' ', 'g'),  -- normalize spaces
                    '\bvon der\b', 'vd', 'gi'),                   -- von der -> vd
                '\bvon\b', 'v', 'gi'),                            -- von -> v
            '\bvom\b', 'v', 'gi')                                 -- vom -> v
    );
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Functional index for normalized name search
CREATE INDEX idx_dogs_name_normalized ON dogs(normalize_dog_name(name));

-- ============================================================================
-- PEDIGREE CTE QUERY (for reference - used in application)
-- ============================================================================

-- Example pedigree query with linebreeding calculation
-- This is the PostgreSQL equivalent of the legacy MySQL query
/*
WITH RECURSIVE pedigree AS (
    -- Base case: target dog
    SELECT
        id, name, sex, date_of_birth, sire, dam,
        registration_number, titles, obedience, grade,
        hip_score, elbow_score, classification, certifications, hneg,
        ''::TEXT AS path,
        0 AS gen
    FROM dogs
    WHERE name = $1 AND activated = TRUE

    UNION ALL

    -- Recursive: sires
    SELECT
        s.id, s.name, s.sex, s.date_of_birth, s.sire, s.dam,
        s.registration_number, s.titles, s.obedience, s.grade,
        s.hip_score, s.elbow_score, s.classification, s.certifications, s.hneg,
        p.path || 'S',
        p.gen + 1
    FROM pedigree p
    JOIN dogs s ON p.sire = s.name AND s.activated = TRUE
    WHERE p.gen < 5 AND p.sire IS NOT NULL AND p.sire != ''

    UNION ALL

    -- Recursive: dams
    SELECT
        d.id, d.name, d.sex, d.date_of_birth, d.sire, d.dam,
        d.registration_number, d.titles, d.obedience, d.grade,
        d.hip_score, d.elbow_score, d.classification, d.certifications, d.hneg,
        p.path || 'D',
        p.gen + 1
    FROM pedigree p
    JOIN dogs d ON p.dam = d.name AND d.activated = TRUE
    WHERE p.gen < 5 AND p.dam IS NOT NULL AND p.dam != ''
),
linebreeding AS (
    SELECT
        name,
        STRING_AGG(gen::TEXT, '-' ORDER BY gen) AS lb_gens,
        MIN(gen) AS min_gen
    FROM pedigree
    WHERE gen > 0
    GROUP BY id, name
    HAVING COUNT(*) > 1
)
SELECT
    p.*,
    COALESCE(
        (SELECT 'Linebreeding: ' || STRING_AGG(name || ' ' || lb_gens, ', ' ORDER BY min_gen) FROM linebreeding),
        'Linebreeding: None'
    ) AS linebreeding_summary
FROM pedigree p
ORDER BY gen, path;
*/

-- ============================================================================
-- TRIGGER FOR UPDATED_AT TIMESTAMPS
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_dogs_updated_at
    BEFORE UPDATE ON dogs
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_dog_photos_updated_at
    BEFORE UPDATE ON dog_photos
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_slideshows_updated_at
    BEFORE UPDATE ON slideshows
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- REQUIRED EXTENSIONS
-- ============================================================================

-- For trigram search (fuzzy name matching)
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ============================================================================
-- MIGRATION NOTES
-- ============================================================================

-- Data migration from MariaDB:
-- 1. Export dogsInfo and dogsAddInfo, JOIN on dogID
-- 2. Map dogsFemales.dogID -> is_female = TRUE
-- 3. Map dogsStudDogs.dogID -> is_stud_dog = TRUE
-- 4. Map dogsupncoming.dogID -> is_upcoming = TRUE
-- 5. Convert 'Y'/'N' activated to TRUE/FALSE
-- 6. Photos: migrate dogsPhoto records, upload files to PayloadCMS
-- 7. Content tables -> PayloadCMS collections
