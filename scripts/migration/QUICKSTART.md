# Migration Quick Start Guide

Get up and running with the migration in 5 minutes.

## Prerequisites

```bash
# Install dependencies (mysql2 for source database)
pnpm add -D mysql2 @types/mysql2
```

## Step 1: Configure Databases

Copy the example environment file:

```bash
cp scripts/migration/.env.example .env.migration
```

Edit `.env.migration` with your database credentials:

```bash
# Source (MariaDB)
SOURCE_DB_HOST=your-mariadb-host
SOURCE_DB_PORT=3306
SOURCE_DB_USER=root
SOURCE_DB_PASSWORD=your_password
SOURCE_DB_NAME=rhosyngs_dogdb

# Target (PostgreSQL)
TARGET_DB_HOST=localhost
TARGET_DB_PORT=5432
TARGET_DB_USER=postgres
TARGET_DB_PASSWORD=your_password
TARGET_DB_NAME=rhosyngsd
```

Load the environment:

```bash
source .env.migration
# Or export manually
export SOURCE_DB_HOST=your-mariadb-host
# ... etc
```

## Step 2: Prepare Target Database

```bash
# Create database
createdb -U postgres rhosyngsd

# Load schema
psql -U postgres -d rhosyngsd -f reference/schema.sql

# Prepare for migration (add unique constraints)
psql -U postgres -d rhosyngsd -f scripts/migration/prepare-target-db.sql
```

## Step 3: Test Migration (Dry Run)

```bash
pnpm migrate:dry-run
```

This will:

- Connect to both databases
- Process all data
- Show statistics
- NOT write anything to target database

Review the output for any errors or warnings.

## Step 4: Run Migration

```bash
# Full migration (all data)
pnpm migrate

# Or migrate in stages:
pnpm migrate:dogs      # Dogs table only
pnpm migrate:photos    # Photos records only
pnpm migrate:content   # Content export only
```

Expected time:

- Dogs (53k records): 5-10 minutes
- Photos: 2-5 minutes
- Content: 1-2 minutes

## Step 5: Validate

```bash
pnpm migrate:validate
```

This checks:

- Record counts match
- Featured flags are correct
- Sample data integrity
- Pedigree references

You should see all checks pass (✅).

## Step 6: Handle Photos

Photos need manual upload to PayloadCMS:

```bash
# 1. Review the photo mapping file
cat migration-output/photo-file-mapping.json

# 2. Upload images to PayloadCMS through admin interface
# Keep track of: old PhotoID → new PayloadCMS media ID

# 3. Create mapping file with PayloadCMS IDs
# Format:
# [
#   {
#     "oldPhotoId": 123,
#     "payloadMediaId": 456,
#     "fileName": "dog-photo.jpg"
#   }
# ]

# 4. Update photo records
pnpm tsx scripts/migration/update-photo-media-ids.ts photo-mappings.json
```

## Step 7: Import Content

Import JSON files into PayloadCMS:

```bash
ls migration-output/

# Files to import:
# - articles.json        → articles collection
# - about-pages.json     → about-pages collection
# - news.json            → news collection
# - faq.json             → faq-categories collection
# - encyclopedia.json    → encyclopedia collection
```

Use PayloadCMS admin interface or API to import these files.

## Troubleshooting

### Connection Refused

Check:

- Database servers are running
- Credentials are correct
- Firewall allows connections

```bash
# Test MariaDB connection
mysql -h SOURCE_DB_HOST -u SOURCE_DB_USER -p SOURCE_DB_NAME

# Test PostgreSQL connection
psql -h TARGET_DB_HOST -U TARGET_DB_USER -d TARGET_DB_NAME
```

### Out of Memory

Reduce batch size:

```bash
pnpm migrate -- --batch-size=100
```

### Validation Fails

Check specific issues in validation output. Common causes:

- Migration didn't complete
- Database constraints issue
- Data loss during transfer

Re-run specific migrations:

```bash
pnpm migrate:dogs      # Re-run dogs migration
pnpm migrate:validate  # Validate again
```

## Common Commands

```bash
# Dry run (test without writing)
pnpm migrate:dry-run

# Full migration
pnpm migrate

# Dogs only
pnpm migrate:dogs

# Validate results
pnpm migrate:validate

# Help
pnpm migrate -- --help
```

## Next Steps

After successful migration:

1. ✅ Validate data
2. ✅ Upload photos
3. ✅ Import content
4. Test application features
5. Backup PostgreSQL database
6. Point DNS to new server
7. Monitor for issues

## Support

See full documentation: `scripts/migration/README.md`
