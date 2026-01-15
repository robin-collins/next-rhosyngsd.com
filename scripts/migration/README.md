# Data Migration Scripts

Comprehensive migration tooling for migrating Rhosyn GSD website from legacy MariaDB to PostgreSQL + PayloadCMS.

## Overview

This migration handles:

- **53,000+ dog records** from `dogsInfo` + `dogsAddInfo` tables
- **Featured flags** from junction tables (`dogsStudDogs`, `dogsFemales`, `dogsupncoming`)
- **Photo records** via PayloadCMS upload collection
- **Content** (articles, news, FAQ, encyclopedia) exported as JSON for PayloadCMS import

> **Photo Migration Update (2026-01-15)**: Photos now migrate directly to PayloadCMS `dog-photos` collection. See [PHOTO_MIGRATION.md](./PHOTO_MIGRATION.md) for details.

## Prerequisites

```bash
# Install required dependencies
pnpm add -D mysql2 @types/mysql2
```

## Environment Setup

Create a `.env` file or export environment variables:

```bash
# Source Database (MariaDB)
SOURCE_DB_HOST=localhost
SOURCE_DB_PORT=3306
SOURCE_DB_USER=root
SOURCE_DB_PASSWORD=your_password
SOURCE_DB_NAME=rhosyngs_dogdb

# Target Database (PostgreSQL)
TARGET_DB_HOST=localhost
TARGET_DB_PORT=5432
TARGET_DB_USER=postgres
TARGET_DB_PASSWORD=your_password
TARGET_DB_NAME=rhosyngsd
```

## Quick Start

```bash
# 1. Dry run to test (no data written)
pnpm tsx scripts/migration/index.ts --dry-run

# 2. Run full migration
pnpm tsx scripts/migration/index.ts --all --verbose

# 3. Validate migration
pnpm tsx scripts/migration/index.ts --validate
```

## Migration Steps

### Step 1: Prepare Target Database

Ensure PostgreSQL schema is created:

```bash
psql -U postgres -d rhosyngsd -f reference/schema.sql
```

### Step 2: Migrate Dogs

Migrates all dog records with featured flags:

```bash
pnpm tsx scripts/migration/index.ts --dogs
```

This will:

- Combine `dogsInfo` + `dogsAddInfo` tables
- Map column names (e.g., `Gd` → `grade`, `RegNo` → `registration_number`)
- Extract featured flags from junction tables
- Convert `activated` enum ('Y'/'N') to boolean
- Handle German name variants normalization
- Process ~53,000 records in batches

### Step 3: Migrate Photos

Migrates photos directly to PayloadCMS dog-photos collection:

```bash
pnpm tsx scripts/migration/index.ts --photos
```

This will:

- Create records in PayloadCMS `dog-photos` upload collection
- Upload image files if `LEGACY_PHOTOS_DIR` environment variable is set
- Preserve display order, captions, and dog associations
- Generate thumbnails and optimized images automatically

**Two Migration Modes:**

1. **Metadata Only**: Migrate without files, upload manually later via admin panel
2. **Full Migration**: Set `LEGACY_PHOTOS_DIR` to upload files during migration

For detailed instructions, see **[PHOTO_MIGRATION.md](./PHOTO_MIGRATION.md)**.

### Step 4: Migrate Content

Exports content as JSON files for PayloadCMS import:

```bash
pnpm tsx scripts/migration/index.ts --content
```

This creates JSON files in `migration-output/`:

- `articles.json` - Breed articles
- `about-pages.json` - About Rhosyn pages
- `news.json` - News and announcements
- `faq.json` - FAQ categories and entries
- `encyclopedia.json` - Glossary terms

**Import these files into PayloadCMS** using the admin interface or API.

### Step 5: Validate

Run validation checks to ensure data integrity:

```bash
pnpm tsx scripts/migration/index.ts --validate
```

Validates:

- Record counts match
- Featured flags are correct
- Sample data integrity (100 random dogs)
- Pedigree references
- Photo counts

## Photo Upload Process

The photo migration has been redesigned to use PayloadCMS directly.

**Quick Start:**

```bash
# Metadata only (upload files later via admin)
pnpm tsx scripts/migration/index.ts --photos

# OR: Full migration with files
export LEGACY_PHOTOS_DIR=/path/to/legacy/photos
pnpm tsx scripts/migration/index.ts --photos
```

**Manual Upload (if metadata-only):**

1. Open PayloadCMS admin: `http://localhost:3000/admin/collections/dog-photos`
2. Edit each record and upload corresponding image file
3. PayloadCMS generates thumbnails automatically

**See [PHOTO_MIGRATION.md](./PHOTO_MIGRATION.md) for complete guide.**

## Command Line Options

```
--dry-run              Run without writing to target database
--verbose              Show detailed progress
--dogs                 Migrate dogs only
--photos               Migrate photos only
--content              Migrate content only
--validate             Run validation only
--all                  Migrate all (default)
--batch-size=N         Records per batch (default: 500)
--continue-on-error    Continue on errors instead of stopping
--help, -h             Show help message
```

## Examples

```bash
# Dry run with verbose output
pnpm tsx scripts/migration/index.ts --dry-run --verbose

# Migrate only dogs with larger batches
pnpm tsx scripts/migration/index.ts --dogs --batch-size=1000

# Continue migration even if some records fail
pnpm tsx scripts/migration/index.ts --all --continue-on-error

# Run validation to check migration integrity
pnpm tsx scripts/migration/index.ts --validate
```

## Data Mapping

### Dogs Table Mapping

| Legacy (MariaDB)             | Target (PostgreSQL)        | Notes                 |
| ---------------------------- | -------------------------- | --------------------- |
| `dogsInfo.dogID`             | `dogs.id`                  | Auto-generated serial |
| `dogsInfo.Name`              | `dogs.name`                | Primary identifier    |
| `dogsInfo.Sex`               | `dogs.sex`                 | M/F enum              |
| `dogsInfo.DOB`               | `dogs.date_of_birth`       | Date conversion       |
| `dogsInfo.Sire`              | `dogs.sire`                | Name-based reference  |
| `dogsInfo.Dam`               | `dogs.dam`                 | Name-based reference  |
| `dogsInfo.RegNo`             | `dogs.registration_number` |                       |
| `dogsInfo.Titles`            | `dogs.titles`              |                       |
| `dogsInfo.Obedience`         | `dogs.obedience`           |                       |
| `dogsInfo.Gd`                | `dogs.grade`               | Ex, VG, G, etc.       |
| `dogsInfo.HipScore`          | `dogs.hip_score`           |                       |
| `dogsInfo.ElbowScore`        | `dogs.elbow_score`         |                       |
| `dogsInfo.Classification`    | `dogs.classification`      |                       |
| `dogsInfo.Certifications`    | `dogs.certifications`      |                       |
| `dogsInfo.HNEG`              | `dogs.hneg`                | Haemophilia status    |
| `dogsInfo.activated`         | `dogs.activated`           | Y/N → boolean         |
| `dogsAddInfo.Colour`         | `dogs.colour`              |                       |
| `dogsAddInfo.Owner`          | `dogs.owner`               |                       |
| `dogsAddInfo.Breeder`        | `dogs.breeder`             |                       |
| `dogsAddInfo.Height`         | `dogs.height`              |                       |
| `dogsAddInfo.EyeColour`      | `dogs.eye_colour`          |                       |
| `dogsAddInfo.SurveyCritique` | `dogs.survey_critique`     |                       |
| `dogsAddInfo.BreedingAdvice` | `dogs.breeding_advice`     | Public display        |
| `dogsAddInfo.ShowResults`    | `dogs.show_results`        | Free-form text        |
| `dogsStudDogs.dogID`         | `dogs.is_stud_dog`         | Boolean flag          |
| `dogsFemales.dogID`          | `dogs.is_female`           | Boolean flag          |
| `dogsupncoming.dogID`        | `dogs.is_upcoming`         | Boolean flag          |
| `ORDER` column               | `dogs.display_order`       | From junction tables  |

### Name Normalization

German name variants are normalized for consistent matching:

- `von der` → `vd`
- `v.d.` → `vd`
- `aus der` → `ad`
- `von` → `v`
- `vom` → `v`

This is handled by the `normalize_dog_name()` PostgreSQL function.

## Troubleshooting

### Connection Issues

**Error:** `ECONNREFUSED`

Check:

- Database servers are running
- Host/port are correct
- Firewall allows connections

### Out of Memory

**Error:** `JavaScript heap out of memory`

Solution:

```bash
# Reduce batch size
pnpm tsx scripts/migration/index.ts --batch-size=100
```

### Invalid Dates

Legacy MariaDB may have `0000-00-00` dates. These are converted to `NULL` automatically.

### Character Encoding

If you see garbled characters:

1. Check source database encoding
2. Ensure UTF-8 encoding on both sides
3. May need to add `charset: 'utf8mb4'` to MySQL connection config

### Performance

For large datasets:

- Increase `--batch-size` (try 1000 or 2000)
- Run migrations during low-traffic periods
- Consider running migrations on database server for network speed

## File Structure

```
scripts/migration/
├── index.ts                    # Main orchestrator
├── config.ts                   # Configuration and utilities
├── utils.ts                    # Helper functions
├── migrate-dogs.ts             # Dogs migration
├── migrate-photos.ts           # Photos migration (PayloadCMS)
├── migrate-content.ts          # Content export
├── validate.ts                 # Validation checks
├── update-photo-media-ids.ts   # DEPRECATED (no longer needed)
├── README.md                   # This file
└── PHOTO_MIGRATION.md          # Photo migration guide
```

## Safety Features

- **Dry Run Mode:** Test migrations without writing data
- **Batch Processing:** Prevents memory issues with large datasets
- **Progress Indicators:** Real-time progress bars and stats
- **Error Handling:** Continue-on-error mode for resilience
- **Validation:** Comprehensive checks for data integrity
- **Upsert Logic:** ON CONFLICT handling prevents duplicates

## Post-Migration Checklist

- [ ] Run validation checks
- [ ] Verify photo migration (check PayloadCMS admin)
- [ ] Upload remaining photos if metadata-only migration
- [ ] Import content JSON files
- [ ] Test dog profile pages
- [ ] Test pedigree queries
- [ ] Test search functionality
- [ ] Verify featured listings
- [ ] Check photo galleries and carousels
- [ ] Test admin functions
- [ ] Backup target database

## Support

For issues or questions:

1. Check this README
2. Review error messages carefully
3. Check database logs
4. Verify environment variables
5. Test with `--dry-run` first
