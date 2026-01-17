# rhosyngsd.com Website Feature Specification

## Overview

A professional German Shepherd breeding kennel website showcasing Rhosyn Kennels, founded in 1973. The site serves as a comprehensive resource for prospective buyers, breeders, and German Shepherd enthusiasts.

**Database Scale**: ~53,000 animals with complete historical pedigree records.

---

## Core Features

### 1. Dog Database & Profiles

- **Individual Dog Profiles** — Detailed SEO-friendly pages (`/dogs/[name-slug]`) with:
  - Titles and registration number
  - Photo slideshow (auto-detected: 1 photo = single image, 2+ = slideshow using modern CSS carousel)
  - Health scores (hip/elbow grades only, not certificate numbers)
  - Breed critique (free-form text)
  - Show results (free-form text field)
  - Breeding advice (public display)
  - Links to sire/dam profiles

- **Pedigree Viewer** — Five-generation interactive pedigree charts with:
  - **Gen 1 (Sire/Dam)**: Full mini-cards with photo, name, titles, health grades
  - **Gen 2**: Full mini-cards with smaller images
  - **Gen 3**: Name, titles, health grades (no photo)
  - **Gen 4**: Name, titles, health grades (smaller text)
  - **Gen 5**: Name only
  - All ancestors link to their profile pages
  - Linebreeding analysis showing where ancestors appear multiple times (e.g., "3-4" = appears in gen 3 and 4)
  - Click any ancestor to view details or recenter the tree on them
  - "Unknown" placeholders for incomplete pedigree data

- **Progeny Search** — Find all offspring of a specific animal via global search with filters
- **Sibling Search** — Find dogs sharing the same parentage via global search with filters
- **Animal Name Search** — Global search bar with:
  - Normalized matching (case-insensitive, von/v/vom/vd/von der variants)
  - Auto-redirect on exact match
  - Paginated results list (20-50 per page) for partial matches
  - Progeny/sibling filter options

- **Dog Lifecycle**:
  - Full retention: all dogs remain visible forever, just removed from featured sections when deceased/retired
  - `activated` flag used for soft delete (hides from public, keeps for pedigree integrity)
  - Parent relationships stored as name strings (not foreign keys) matching legacy system

### 2. Featured Animal Listings

- **Stud Dogs** — Active male dogs available for stud service (boolean flag `isStudDog`)
- **Females** — Active breeding female showcase (boolean flag `isFemale`)
- **Excellent Graded Animals** — Dogs with 'Rhosyn' kennel prefix AND 'Ex' (Excellent) grade

### 3. Content Sections

- **Breed Articles** — Educational content on health conditions (Heartworm, OCD, Chondrodysplasia), dentition, and breed standards
  - Rich content format: full rich text with images, headers, lists, tables
  - Informational only (no links to affected dogs in database)

- **News & Archives** — Announcements and full historical news repository since 2002, paginated listing

- **About Rhosyn** — Admin-managed collection of articles in PayloadCMS (history, philosophy, milestones displayed as a section)

- **FAQ** — Admin-managed categories through PayloadCMS with Q&A entries

### 4. Educational Resources

- **Encyclopedia** — Simple glossary format: German terminology and canine anatomy term/definition pairs, alphabetical listing with search
- **Breed Critique Library** — Professional evaluations and breeding advice (linked from dog profiles)

### 5. Sales & Contact

- **For Sale Listings** — PayloadCMS articles in dedicated section with:
  - Manual links to sire/dam profile pages
  - Admin removes listings when sold

- **Contact Form** — Email verification flow:
  - 6-digit verification code sent to user's email
  - 15-30 minute code validity window
  - After verification, email sends immediately via SMTP
  - Rate limiting for anti-spam (no CAPTCHA)

- **Direct Contact** — Phone number displayed in site header/footer, click-to-call on mobile

- **Newsletter Signup** — Local subscriber storage with SMTP sending (no third-party service)

### 6. Visual Media

- **Image Storage** — PayloadCMS built-in media handling
- **Watermarking** — Subtle corner logo watermark applied on display (original preserved; future: also save watermarked version on upload)
- **Slideshows** — Modern CSS carousel replacing legacy JSSOR
- **Dog Photos** — Linked to dog name, displayed on profile with auto slideshow for multiple photos
- **Article Images** — Embedded in articles via PayloadCMS rich text

### 7. Print & Export

- **Print Stylesheets** — CSS print styles for clean pedigree and profile printing
- **PDF Export** — Downloadable PDF pedigrees with:
  - Full 5-generation pedigree
  - Photo thumbnails for each ancestor
  - Linebreeding analysis
  - Animal information

### 8. Legal & Information

- **Terms of Use** — Admin-managed through PayloadCMS
- **Privacy Policy** — Admin-managed through PayloadCMS
- **Cookie Policy** — Admin-managed through PayloadCMS
- **Sitemap** — SEO XML sitemap only (no human-browsable page)

---

## Dog Management

### Architecture (Hybrid Approach)

The dog management system uses a hybrid architecture that splits responsibilities:

- **Dog Records**: PostgreSQL `dogs` table (~53,000 records)
  - All dog data (name, pedigree, health, titles, dates)
  - Parent relationships stored as name strings (sire/dam)
  - Boolean flags for featured status (stud, female, upcoming)
  - Direct PostgreSQL queries for performance at scale

- **Dog Photos**: PayloadCMS `dog-photos` collection
  - Photo uploads managed through PayloadCMS interface
  - Links to dogs via name string (not foreign key)
  - Display order and activation flags
  - Leverages PayloadCMS media handling and watermarking

- **Decision Rationale**: See `DOGS_PAYLOAD_INTEGRATION.md` for full analysis
  - Dogs stay in PostgreSQL for performance (53k records, complex pedigree queries)
  - Photos moved to PayloadCMS for admin UX and media management
  - Custom admin views bridge the two systems

### API Endpoints

- **`GET /api/dogs/search?q=<query>`** — Typeahead search with pg_trgm fuzzy matching
  - Returns: `{ dogs: [{ id, name, sex, date_of_birth, registration_number }] }`
  - Used by: DogTypeaheadField component in PayloadCMS photo uploads

- **`GET /api/dogs/[id]`** — Get individual dog details
  - Returns: Full dog record with computed fields
  - Used by: Dog profile pages, admin edit forms

- **`PUT /api/dogs/[id]`** — Update dog record
  - Accepts: Partial dog data for updates
  - Used by: Admin edit forms at `/admin/dogs/[id]`

- **`GET /api/dogs/[id]/photos`** — Get photos for a dog
  - Returns: Array of PayloadCMS media references with display order
  - Used by: Dog profile photo carousels

### Admin Interface

- **`/admin/dogs`** — Custom dog list view (integrated with PayloadCMS layout)
  - Search bar with instant typeahead
  - Pagination controls (50 per page)
  - Quick access to edit forms
  - Displays name, sex, DOB, registration number

- **`/admin/dogs/[id]`** — Dog edit form
  - All dog fields editable
  - Featured status toggles (stud, female, upcoming)
  - Link to photo management
  - Saves to PostgreSQL via API

- **`/admin/collections/dog-photos`** — PayloadCMS photo upload interface
  - DogTypeaheadField for selecting dog by name
  - Standard PayloadCMS media upload with preview
  - Display order and activation controls
  - Batch upload support for multiple photos per dog

### Integration Points

- **DogTypeaheadField Component**: Custom PayloadCMS field component
  - Provides search-as-you-type for dog names
  - Displays name, sex, DOB for disambiguation
  - Used in `dog-photos` collection schema
  - Queries `/api/dogs/search` endpoint

- **Photo Display**: Dog profile pages query both systems
  - Fetch dog data from PostgreSQL
  - Fetch photos from `dog-photos` collection via PayloadCMS API
  - Display in auto-carousel (single photo = static, 2+ = carousel)

---

## Tech Stack

- **Framework**: Next.js v16
- **Database**: PostgreSQL
- **CMS**: PayloadCMS (full admin, no Prisma)
- **State Management**: Zustand
- **Validation**: Zod
- **Caching**: ValKey (Redis OSS fork)
- **Deployment**: Docker Compose stack (web, postgres, valkey containers)
- **Analytics**: Privacy-focused (Plausible/Umami or similar)

### Rendering Strategy

- **Hybrid**:
  - SSG for stable pages (legal, FAQ)
  - SSR/ISR for dogs and dynamic content

### Caching Strategy

- Query result caching (search, pedigree traversals, progeny/siblings)
- Selective caching of expensive operations (pedigree calculations, linebreeding analysis)
- Hybrid invalidation: short TTL for most caches, immediate invalidation for critical updates

---

## Database Schema

The database architecture splits responsibilities between PostgreSQL tables (dog-specific data) and PayloadCMS collections (content management).

**Full schema**: @reference/schema.sql

### PostgreSQL Tables

#### `dogs` — Primary Animal Records

The main table combining legacy `dogsInfo` and `dogsAddInfo` tables (~53,000 records).

| Column                | Type         | Description                               |
| --------------------- | ------------ | ----------------------------------------- |
| `id`                  | SERIAL       | Primary key                               |
| `name`                | VARCHAR(200) | Registered name (used for pedigree joins) |
| `sex`                 | CHAR(1)      | 'M' or 'F'                                |
| `date_of_birth`       | DATE         | Birth date                                |
| `sire`                | VARCHAR(200) | Father's name (name-based join)           |
| `dam`                 | VARCHAR(200) | Mother's name (name-based join)           |
| `registration_number` | VARCHAR(50)  | Official registry number                  |
| `titles`              | VARCHAR(100) | Earned titles (SchH3, VA, etc.)           |
| `obedience`           | VARCHAR(50)  | Obedience qualifications                  |
| `grade`               | VARCHAR(50)  | Breed grading (Ex, VG, G, etc.)           |
| `hip_score`           | VARCHAR(50)  | Hip health grade                          |
| `elbow_score`         | VARCHAR(50)  | Elbow health grade                        |
| `classification`      | VARCHAR(50)  | Breed classification                      |
| `certifications`      | VARCHAR(100) | Additional certifications                 |
| `hneg`                | VARCHAR(50)  | Haemophilia negative status               |
| `colour`              | TEXT         | Coat colour description                   |
| `height`              | TEXT         | Height measurement                        |
| `eye_colour`          | TEXT         | Eye colour                                |
| `owner`               | TEXT         | Current owner                             |
| `breeder`             | TEXT         | Breeder name                              |
| `imported`            | TEXT         | Import information                        |
| `microchip_tattoo`    | TEXT         | Identification number                     |
| `survey_critique`     | TEXT         | Breed survey critique                     |
| `surveyor`            | TEXT         | Surveyor name                             |
| `faults_virtues`      | TEXT         | Noted faults and virtues                  |
| `breeding_advice`     | TEXT         | Breeding recommendations (public)         |
| `linebreeding`        | TEXT         | Pre-calculated linebreeding info          |
| `show_results`        | TEXT         | Free-form show results                    |
| `is_stud_dog`         | BOOLEAN      | Featured as stud dog                      |
| `is_female`           | BOOLEAN      | Featured as breeding female               |
| `is_upcoming`         | BOOLEAN      | Featured as upcoming dog                  |
| `display_order`       | INTEGER      | Sort order in featured listings           |
| `activated`           | BOOLEAN      | TRUE = visible, FALSE = soft deleted      |
| `created_at`          | TIMESTAMPTZ  | Record creation time                      |
| `updated_at`          | TIMESTAMPTZ  | Last modification time                    |

**Key Indexes:**

- `idx_dogs_name` — Primary name lookup
- `idx_dogs_name_normalized` — Normalized search (von/v/vom variants)
- `idx_dogs_sire`, `idx_dogs_dam` — Pedigree traversal
- `idx_dogs_name_trgm` — Trigram index for fuzzy search
- Partial indexes for featured listings and excellent grades

#### `dog_photos` — Photo-to-Dog Links

Links PayloadCMS media files to dogs by name.

| Column             | Type         | Description                |
| ------------------ | ------------ | -------------------------- |
| `id`               | SERIAL       | Primary key                |
| `dog_name`         | VARCHAR(200) | Dog name reference         |
| `payload_media_id` | INTEGER      | PayloadCMS media reference |
| `description`      | TEXT         | Photo caption              |
| `photo_class`      | VARCHAR(20)  | 'Dogs' or 'Content'        |
| `display_order`    | INTEGER      | Sort order in slideshow    |
| `activated`        | BOOLEAN      | Visibility flag            |

#### `newsletter_subscribers` — Newsletter List

| Column            | Type         | Description                       |
| ----------------- | ------------ | --------------------------------- |
| `id`              | SERIAL       | Primary key                       |
| `email`           | VARCHAR(255) | Unique email address              |
| `name`            | VARCHAR(255) | Subscriber name                   |
| `subscribed_at`   | TIMESTAMPTZ  | Subscription date                 |
| `unsubscribed_at` | TIMESTAMPTZ  | Unsubscribe date (NULL if active) |
| `is_active`       | BOOLEAN      | Active subscription flag          |
| `ip_address`      | INET         | Signup IP                         |
| `user_agent`      | TEXT         | Browser info                      |

#### `email_verifications` — Contact Form Verification

| Column            | Type         | Description                 |
| ----------------- | ------------ | --------------------------- |
| `id`              | SERIAL       | Primary key                 |
| `email`           | VARCHAR(255) | Email to verify             |
| `code`            | CHAR(6)      | 6-digit verification code   |
| `verified`        | BOOLEAN      | Verification status         |
| `contact_name`    | VARCHAR(255) | Sender name                 |
| `contact_phone`   | VARCHAR(50)  | Sender phone                |
| `contact_message` | TEXT         | Message content             |
| `ip_address`      | INET         | Sender IP (rate limiting)   |
| `attempts`        | INTEGER      | Verification attempts       |
| `created_at`      | TIMESTAMPTZ  | Code creation time          |
| `expires_at`      | TIMESTAMPTZ  | Code expiration (15-30 min) |
| `verified_at`     | TIMESTAMPTZ  | Verification timestamp      |

#### `slideshows` / `slideshow_photos` — Front Page Slideshow

Configuration for the front page carousel.

### PayloadCMS Collections

PayloadCMS manages content types with its own tables:

| Collection       | Purpose                          | Legacy Table                                  |
| ---------------- | -------------------------------- | --------------------------------------------- |
| `users`          | Admin authentication (2-3 users) | `dogsmanagement`                              |
| `media`          | Image storage with watermarking  | `images`, `dogsPhoto`                         |
| `articles`       | Breed articles                   | `dogsBreedArticles`                           |
| `about-pages`    | About Rhosyn section             | `about_rhosyn`                                |
| `news`           | News & announcements             | `rhosyn_news`                                 |
| `faq-categories` | FAQ category management          | —                                             |
| `faq-entries`    | FAQ Q&A entries                  | `dogsFAQ`                                     |
| `encyclopedia`   | Glossary terms                   | `dogs_encyclopedia`, `dogs_encyclopedia_text` |
| `for-sale`       | Sale listings                    | `for_sale`                                    |
| `legal-pages`    | Terms, Privacy, Cookies          | `notices`                                     |

### Database Views

Pre-defined views for common queries:

```sql
-- Active dogs only
CREATE VIEW active_dogs AS
SELECT * FROM dogs WHERE activated = TRUE;

-- Excellent graded Rhosyn dogs
CREATE VIEW excellent_dogs AS
SELECT * FROM dogs WHERE activated = TRUE AND grade = 'Ex' AND name LIKE 'Rhosyn%';

-- Featured listings
CREATE VIEW stud_dogs AS ...
CREATE VIEW breeding_females AS ...
```

### Name Normalization Function

PostgreSQL function for consistent name matching:

```sql
CREATE FUNCTION normalize_dog_name(input_name TEXT) RETURNS TEXT
-- Converts: "von der" → "vd", "von" → "v", "vom" → "v"
-- Normalizes spacing, case-insensitive
```

### Pedigree Query Pattern

5-generation pedigree with linebreeding analysis using recursive CTE:

```sql
WITH RECURSIVE pedigree AS (
    -- Base: target dog
    SELECT *, ''::TEXT AS path, 0 AS gen FROM dogs WHERE name = $1
    UNION ALL
    -- Recursive: sires (path || 'S') and dams (path || 'D')
    ...
),
linebreeding AS (
    -- Find ancestors appearing multiple times
    SELECT name, STRING_AGG(gen::TEXT, '-') AS lb_gens
    FROM pedigree WHERE gen > 0
    GROUP BY id, name HAVING COUNT(*) > 1
)
SELECT * FROM pedigree ...
```

### Required Extensions

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;  -- Fuzzy name search
```

---

## Design & UX

- **Mobile-first responsive** design
- **Maintenance page**: Static nginx-served page when app container is down

---

## Admin Management System

- **PayloadCMS** handles all admin functions (replaces legacy cookie-based auth)
- **Users**: 2-3 trusted admin users
- **Modules**:
  - Dogs (CRUD, featured flags, pedigree linking)
  - For Sale (article creation with sire/dam links)
  - News (announcements, archive)
  - FAQ (categories and entries)
  - Encyclopedia (glossary terms)
  - About Rhosyn (article collection)
  - Legal notices (Terms, Privacy, Cookies)
  - Media (bulk upload 10-50 images with progress indicator)

### Backup Strategy

- Automated weekly PostgreSQL database dumps, emailed
- Image/mutable content automatically backed up offsite via SFTP

---

## Data Migration

- **One-time cutover**: Migrate data once from legacy MariaDB, switch DNS, old site goes offline
- **No URL preservation needed**: Fresh URL structure

### Migration Steps

1. **Dogs Table**
   - Export `dogsInfo` JOIN `dogsAddInfo` ON `dogID`
   - Map column names (e.g., `Gd` → `grade`, `RegNo` → `registration_number`)
   - Convert `activated` enum ('Y'/'N') to BOOLEAN

2. **Featured Flags**
   - Query `dogsFemales` → set `is_female = TRUE` on matching dogs
   - Query `dogsStudDogs` → set `is_stud_dog = TRUE` on matching dogs
   - Query `dogsupncoming` → set `is_upcoming = TRUE` on matching dogs
   - Preserve `ORDER` column as `display_order`

3. **Photos**
   - Upload image files to PayloadCMS media
   - Create `dog_photos` records linking `dog_name` to `payload_media_id`

4. **Content → PayloadCMS**
   - `about_rhosyn` → `about-pages` collection
   - `dogsBreedArticles` → `articles` collection
   - `rhosyn_news` → `news` collection
   - `dogsFAQ` → `faq-entries` collection (create categories first)
   - `dogs_encyclopedia` + `dogs_encyclopedia_text` → `encyclopedia` collection
   - `notices` → `legal-pages` collection

5. **Skipped Tables**
   - `dogsmanagement` — Create fresh admin users in PayloadCMS
   - `pending_email` — Start fresh with new verification system
   - `dogsSlideshows` — Reconfigure in new slideshow system
   - `for_sale` — Recreate as PayloadCMS articles

---

## Old Website Information

### Old Site Database Tables

- `dogsInfo` — Primary dog data (includes `activated` soft-delete flag)
- `dogsAddInfo` — Extended dog information (critique, breeding advice)
- `dogsFemales` / `dogsStudDogs` / `dogsupncoming` — Featured listing assignments
- `dogsPhoto` - Dog photos linked to a dog's name in `dogsInfo`
- `dogsSlideshows` - Slideshow management (front page)
- `for_sale` — Sales listings with active/sold status
- `about_rhosyn` - Articles about Rhosyn German Shepherds kennel
- `rhosyn_news` - News and announcements
- `dogsBreedArticles` — Article content
- `dogs_encyclopedia` / `dogs_encyclopedia_text` — Encyclopedia entries
- `dogsFAQ` — FAQ content
- `images` — Media management
- `notices` — Legal notices
- `dogsmanagement` - Admin management accounts
- `pending_email` - Email queue

### Old Website Database Tables Schema

@reference/rhosyngs_dogdb.sql

### Reference: Pedigree Query with Linebreeding

@reference/pedigree-with-lb.sql

---

## Decisions Log

Summary of key decisions made during specification refinement:

| Decision                 | Choice                             | Rationale                                          |
| ------------------------ | ---------------------------------- | -------------------------------------------------- |
| Photo display mode       | Auto-detect by count               | 1 photo = single, 2+ = slideshow                   |
| Missing pedigree data    | "Unknown" placeholders             | Maintains visual tree structure                    |
| Excellent grade criteria | Rhosyn prefix + "Ex" grade         | Based on actual business logic, not numeric scores |
| Name search matching     | Normalized (von/v/vom/vd variants) | Handles common German name variations              |
| Search no-match behavior | Show paginated results list        | Better UX than empty state                         |
| Featured status storage  | Boolean flags on dog record        | Simpler than junction table for this use case      |
| Dog lifecycle            | Full retention                     | All dogs visible forever for pedigree integrity    |
| Parent relationships     | Name-based strings                 | Match legacy system, avoid migration complexity    |
| Slideshow technology     | Modern CSS carousel                | Replace dated JSSOR library                        |
| Contact form anti-spam   | Rate limiting only                 | Low volume, email verification adds security       |
| Linebreeding handling    | Feature, not bug                   | Valid breeding practice, calculate and display     |
| CMS scope                | Full PayloadCMS                    | Single admin system, no Prisma needed              |
| Image storage            | PayloadCMS media                   | Leverage built-in handling                         |
| Pedigree generations     | 5 generations                      | Extended from original 4-gen spec                  |
| PDF pedigree content     | Full with photos                   | Include linebreeding analysis                      |
| Cache invalidation       | Hybrid approach                    | Short TTL + immediate for critical updates         |
| Newsletter system        | Local SMTP                         | No third-party dependency                          |
| Analytics                | Privacy-focused                    | GDPR-friendly approach                             |
