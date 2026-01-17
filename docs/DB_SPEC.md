# PostgreSQL Database Setup and MariaDB Migration

A Docker Compose profile for initial database setup and data migration from the legacy MariaDB system to PostgreSQL.

## Overview

This specification defines `docker-compose.migration.yml`, a dedicated profile that orchestrates:

1. **PostgreSQL** - Target database with production schema
2. **MariaDB** - Source database with legacy data for migration
3. **Migration Runner** - Container executing TypeScript migration scripts
4. **PayloadCMS Initialization** - Schema setup and admin user seeding

## Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                    docker-compose.migration.yml                      │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────────────────┐ │
│  │  PostgreSQL │◄───│  Migration  │───►│       MariaDB           │ │
│  │   (target)  │    │   Runner    │    │       (source)          │ │
│  └──────┬──────┘    └─────────────┘    └───────────┬─────────────┘ │
│         │                                          │                │
│         ▼                                          ▼                │
│  ┌─────────────┐                          ┌─────────────────────┐  │
│  │postgres_data│                          │mariadb_backup/      │  │
│  │  (shared    │                          │rhosyngs_dogsdb.sql  │  │
│  │   volume)   │                          │(auto-import on init)│  │
│  └─────────────┘                          └─────────────────────┘  │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

## Services

### PostgreSQL (Target Database)

- **Image:** `postgres:16-alpine`
- **Volume:** Uses `rhosyngsd_postgres_data` (same as production `docker-compose.yml`)
- **Schema:** Auto-initialized from `reference/schema.sql` via Docker entrypoint
- **Health Check:** `pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}`

The PostgreSQL container shares the production data volume, meaning migrated data persists for use by the main application after migration completes.

### MariaDB (Source Database)

- **Image:** `mariadb:11-jammy`
- **Volume:** `mariadb_data` (migration-specific, disposable)
- **Auto-Import:** `mariadb_backup/rhosyngs_dogsdb.sql` imported on **first initialization only**
  - Standard Docker behavior: import runs when data volume is empty
  - Subsequent starts preserve existing data
- **Health Check:** `mysqladmin ping -h localhost -u${MARIADB_USER} -p${MARIADB_PASSWORD}`
- **Retention:** Keep running after migration for rollback capability until production cutover confirmed

### Migration Runner

- **Base Image:** `node:20-alpine`
- **Scripts Access:** Git clone repository at runtime
- **Purpose:** Executes TypeScript migration scripts against both databases
- **Depends On:** PostgreSQL healthy, MariaDB healthy
- **Features:**
  - Checkpoint file support for resumable migrations
  - Batch processing (default: 500 records per batch)
  - Validation suite execution

## Environment Configuration

All secrets managed via `.env` file (gitignored).

```bash
# PostgreSQL (Target)
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=rhosyngsd
POSTGRES_USER=rhosyn
POSTGRES_PASSWORD=<secure-password>

# MariaDB (Source)
MARIADB_HOST=mariadb
MARIADB_PORT=3306
MARIADB_DATABASE=rhosyngs_dogdb
MARIADB_USER=root
MARIADB_PASSWORD=<secure-password>
MARIADB_ROOT_PASSWORD=<secure-password>

# PayloadCMS
PAYLOAD_SECRET=<secure-secret>
PAYLOAD_ADMIN_EMAIL=admin@rhosyngsd.com
PAYLOAD_ADMIN_PASSWORD=<secure-password>

# Migration Options
MIGRATION_BATCH_SIZE=500
MIGRATION_CONTINUE_ON_ERROR=false
```

## Data Migration

### Source Data

The `mariadb_backup/rhosyngs_dogsdb.sql` file contains:

- **53,000+ dog records** across `dogsInfo` and `dogsAddInfo` tables
- **Featured flags** in junction tables (`dogsStudDogs`, `dogsFemales`, `dogsupncoming`)
- **Photo records** with file path references (DEPRECATED - now in PayloadCMS)
- **Content** (articles, news, FAQ, encyclopedia)

**PII Status:** Data is sanitized and safe for development use.

**Note (2026-01-15):** The `dog_photos` PostgreSQL table has been deprecated. Photos are now managed through PayloadCMS `dog-photos` collection. See `DOGS_PAYLOAD_INTEGRATION.md` for details.

### Schema Design Decision

**Parent references preserved as VARCHAR (name-based).**

The legacy system uses dog names for sire/dam relationships rather than foreign keys. This design is retained in PostgreSQL:

- Simpler migration path
- Matches existing query patterns
- Name normalization function handles German variants (`von`, `vom`, `v.d.`, etc.)

### Migration Strategy

**Resumable batch ETL with checkpoint support.**

1. Process records in configurable batches (default: 500)
2. Write checkpoint file after each successful batch
3. On interruption, resume from last checkpoint
4. Idempotent upserts (ON CONFLICT) ensure safe re-runs

### Migration Workflow

```bash
# 1. Start migration infrastructure
docker-compose -f docker-compose.migration.yml up -d

# 2. Wait for health checks to pass
docker-compose -f docker-compose.migration.yml ps

# 3. Run migration (executes in migration-runner container)
docker-compose -f docker-compose.migration.yml exec migration-runner pnpm migrate --all --verbose

# 4. Validate migration
docker-compose -f docker-compose.migration.yml exec migration-runner pnpm migrate --validate

# 5. Initialize PayloadCMS and seed admin user
docker-compose -f docker-compose.migration.yml exec migration-runner pnpm payload:init

# 6. Stop MariaDB when ready for production cutover (optional - keep for rollback)
docker-compose -f docker-compose.migration.yml stop mariadb
```

## PayloadCMS Integration

The migration profile handles full PayloadCMS initialization:

1. **Run Payload migrations** - Creates PayloadCMS tables (users, media, etc.)
2. **Seed admin user** - Creates initial admin account for immediate CMS access

This ensures the database is fully ready for the application on first start.

## File Structure

```
rhosyngsd.com/
├── docker-compose.yml              # Production services
├── docker-compose.override.yml     # Development overrides
├── docker-compose.migration.yml    # Migration profile (NEW)
├── mariadb_backup/
│   └── rhosyngs_dogsdb.sql        # Legacy database dump
├── reference/
│   ├── schema.sql                  # PostgreSQL schema
│   └── rhosyngs_dogdb.sql          # Legacy schema reference
└── scripts/
    └── migration/
        ├── index.ts                # Migration orchestrator
        ├── migrate-dogs.ts         # Dog records migration
        ├── migrate-photos.ts       # Photo records migration
        ├── migrate-content.ts      # Content export
        ├── validate.ts             # Validation suite
        └── checkpoint.json         # Resume checkpoint (generated)
```

## Health Checks

Standard database health checks verify readiness before migration:

| Service    | Check                                        | Interval | Retries |
| ---------- | -------------------------------------------- | -------- | ------- |
| PostgreSQL | `pg_isready -U $USER -d $DB`                 | 10s      | 5       |
| MariaDB    | `mysqladmin ping -h localhost -u$USER -p$PW` | 10s      | 5       |

The migration runner waits for both databases to be healthy before executing.

## Verification

After migration, run validation to confirm data integrity:

```bash
pnpm migrate --validate
```

Validates:

- Record counts match between source and target
- Featured flags correctly migrated
- Sample data integrity (100 random records)
- Pedigree reference consistency
- Photo record counts

For detailed validation and troubleshooting, see `scripts/migration/README.md`.

## Quick Reference

| Task                          | Command                                                                                        |
| ----------------------------- | ---------------------------------------------------------------------------------------------- |
| Start migration stack         | `docker-compose -f docker-compose.migration.yml up -d`                                         |
| Check service health          | `docker-compose -f docker-compose.migration.yml ps`                                            |
| Run full migration            | `docker-compose -f docker-compose.migration.yml exec migration-runner pnpm migrate --all`      |
| Dry run (no writes)           | `docker-compose -f docker-compose.migration.yml exec migration-runner pnpm migrate --dry-run`  |
| Validate migration            | `docker-compose -f docker-compose.migration.yml exec migration-runner pnpm migrate --validate` |
| View PostgreSQL logs          | `docker-compose -f docker-compose.migration.yml logs postgres`                                 |
| View MariaDB logs             | `docker-compose -f docker-compose.migration.yml logs mariadb`                                  |
| Stop MariaDB (post-migration) | `docker-compose -f docker-compose.migration.yml stop mariadb`                                  |
| Tear down (keep volumes)      | `docker-compose -f docker-compose.migration.yml down`                                          |
| Tear down (remove all)        | `docker-compose -f docker-compose.migration.yml down -v`                                       |

## Decisions Log

Decisions made during specification refinement:

| Decision                  | Choice                         | Rationale                                               |
| ------------------------- | ------------------------------ | ------------------------------------------------------- |
| Migration strategy        | ETL via TypeScript scripts     | Existing scripts are comprehensive and tested           |
| Schema parent references  | Preserve VARCHAR (name-based)  | Simpler migration, matches legacy queries               |
| PostgreSQL volume         | Shared with production         | Migrated data immediately available for app             |
| MariaDB auto-import       | First initialization only      | Standard Docker pattern, prevents accidental overwrites |
| Migration execution       | Dedicated container            | Self-contained, no local Node.js dependency             |
| Scripts access            | Git clone at runtime           | Always runs latest version of migration scripts         |
| PayloadCMS initialization | Include + seed admin user      | Database fully ready on first app start                 |
| Failure handling          | Checkpoint file for resumption | Long migrations can safely resume after interruption    |
| MariaDB post-migration    | Keep running for rollback      | Safety net until production cutover confirmed           |
| Secrets management        | .env file                      | Simple, gitignored, sufficient for migration workflow   |
| Rollback documentation    | Not needed                     | MariaDB as rollback target is self-documenting          |
| Troubleshooting           | Reference existing docs        | scripts/migration/README.md has comprehensive guide     |

## Next Steps

1. Create `docker-compose.migration.yml` based on this spec
2. Create migration runner Dockerfile
3. Add checkpoint support to migration scripts
4. Add PayloadCMS initialization script
5. Test full migration workflow
6. Document production cutover procedure
