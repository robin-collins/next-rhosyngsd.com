# Database Scripts

Database initialization and seeding scripts for rhosyngsd.com.

## Overview

This directory contains scripts for managing the PostgreSQL database schema and data:

- **db-init.ts** - Initialize database with schema from `reference/schema.sql`
- **db-seed.ts** - Seed database with test data (placeholder for migration phase)
- **init-db.sh** - Shell wrapper for database initialization

## Prerequisites

1. PostgreSQL server running (via Docker Compose or local installation)
2. Environment variables configured (see `.env` file):
   - `POSTGRES_HOST` - Database host (default: localhost)
   - `POSTGRES_PORT` - Database port (default: 5432)
   - `POSTGRES_DB` - Database name (default: rhosyngsd)
   - `POSTGRES_USER` - Database user (default: rhosyngsd)
   - `POSTGRES_PASSWORD` - Database password

## Usage

### TypeScript Scripts (Recommended)

```bash
# Install dependencies first
pnpm install

# Initialize database (creates tables, views, functions)
pnpm db:init

# Seed database with test data
pnpm db:seed
```

### Shell Script (Alternative)

```bash
# Make executable
chmod +x scripts/init-db.sh

# Run initialization
./scripts/init-db.sh
```

## What Gets Created

### Tables

- `dogs` - Main dog records (~53,000 entries)
- `dog_photos` - Photos linked to dogs
- `newsletter_subscribers` - Newsletter subscription management
- `email_verifications` - Contact form verification codes
- `slideshows` - Slideshow configurations
- `slideshow_photos` - Photos in slideshows

### Views

- `active_dogs` - Only activated dogs
- `excellent_dogs` - Rhosyn dogs with 'Ex' grade
- `stud_dogs` - Featured stud dogs
- `breeding_females` - Featured breeding females

### Functions

- `normalize_dog_name(text)` - Normalizes German name variants
- `update_updated_at_column()` - Trigger function for timestamps

### Extensions

- `pg_trgm` - Trigram search for fuzzy name matching

## Database Schema

The complete schema is defined in `/home/tech/projects/rhosyngsd.com/reference/schema.sql`.

Key design decisions:

- Name-based parent linkage (sire/dam as VARCHAR, not FK) matching legacy system
- Boolean flags for featured listings (is_stud_dog, is_female, is_upcoming)
- Soft deletion with `activated` boolean
- PayloadCMS integration via `payload_media_id` references

## Development Workflow

1. Start PostgreSQL:

   ```bash
   docker-compose up -d postgres
   ```

2. Initialize database:

   ```bash
   pnpm db:init
   ```

3. Seed test data:
   ```bash
   pnpm db:seed
   ```

## Migration Phase

The `db-seed.ts` script currently contains placeholder test data. During the migration phase, it will be enhanced to:

- Import full dog records from legacy MariaDB
- Migrate dog photos
- Migrate newsletter subscribers
- Set up slideshow configurations
- Map legacy featured flags (dogsStudDogs, dogsFemales, dogsupncoming)

## Troubleshooting

### Connection Refused

- Ensure PostgreSQL is running: `docker-compose ps`
- Check environment variables are set correctly
- Verify network connectivity to database host

### Schema Conflicts

- If schema already exists, drop the database first:
  ```bash
  psql -U postgres -c "DROP DATABASE rhosyngsd;"
  pnpm db:init
  ```

### Permission Denied

- Ensure database user has sufficient privileges
- For local development, use superuser or ensure proper grants

## Scripts Architecture

### db-init.ts

- Waits for PostgreSQL to be ready (max 30 attempts)
- Creates database if it doesn't exist
- Executes schema.sql from reference directory
- Displays created tables, views, and extensions
- Handles errors gracefully with detailed error messages

### db-seed.ts

- Connects to existing database
- Seeds sample dog records for testing
- Creates slideshow configurations
- Adds test newsletter subscribers
- Idempotent (can be run multiple times)
