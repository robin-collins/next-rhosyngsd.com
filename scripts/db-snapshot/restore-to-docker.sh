#!/bin/bash
################################################################################
# Restore rhosyngsd database snapshot into a Docker PostgreSQL container
#
# Usage:
#   ./restore-to-docker.sh [OPTIONS]
#
# Options:
#   --container NAME   PostgreSQL container name (default: rhosyngsd_postgres)
#   --dump FILE        Path to dump file (default: latest .sql.gz in this dir)
#   --db NAME          Database name (default: rhosyngsd)
#   --user NAME        Database user (default: rhosyn)
#   --help             Show this help message
#
# Prerequisites:
#   - Docker running with a PostgreSQL container already started
#   - The container must have the target database and user created
#
# Example (with the Phantom/Docker stack from README):
#   # 1. Start PostgreSQL container per README instructions
#   # 2. Run this script:
#   ./scripts/db-snapshot/restore-to-docker.sh
################################################################################

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CONTAINER="${CONTAINER:-rhosyngsd_postgres}"
DB="${DB:-rhosyngsd}"
USER="${USER:-rhosyn}"
DUMP=""

# Parse args
while [[ $# -gt 0 ]]; do
  case $1 in
    --container) CONTAINER="$2"; shift 2 ;;
    --dump)      DUMP="$2"; shift 2 ;;
    --db)        DB="$2"; shift 2 ;;
    --user)      USER="$2"; shift 2 ;;
    --help)
      head -22 "$0" | tail -20
      exit 0
      ;;
    *) echo "Unknown option: $1"; exit 1 ;;
  esac
done

# Find dump file if not specified
if [[ -z "$DUMP" ]]; then
  DUMP=$(ls -t "$SCRIPT_DIR"/rhosyngsd-full-*.sql.gz 2>/dev/null | head -1)
  if [[ -z "$DUMP" ]]; then
    echo "ERROR: No dump file found in $SCRIPT_DIR"
    echo "Run pg_dump first or specify --dump <file>"
    exit 1
  fi
fi

echo "=== rhosyngsd Database Restore to Docker ==="
echo "Container: $CONTAINER"
echo "Database:  $DB"
echo "User:      $USER"
echo "Dump file: $DUMP"
echo "Dump size: $(ls -lh "$DUMP" | awk '{print $5}')"
echo ""

# Verify container is running
if ! docker inspect "$CONTAINER" &>/dev/null; then
  echo "ERROR: Container '$CONTAINER' not found. Start it first (see README.md)."
  exit 1
fi

if [[ "$(docker inspect -f '{{.State.Running}}' "$CONTAINER")" != "true" ]]; then
  echo "ERROR: Container '$CONTAINER' is not running."
  exit 1
fi

# Wait for PostgreSQL to be ready
echo "Waiting for PostgreSQL to be ready..."
for i in $(seq 1 30); do
  if docker exec "$CONTAINER" pg_isready -U "$USER" -d "$DB" &>/dev/null; then
    break
  fi
  if [[ $i -eq 30 ]]; then
    echo "ERROR: PostgreSQL not ready after 30 seconds"
    exit 1
  fi
  sleep 1
done
echo "PostgreSQL is ready."

# Ensure pg_trgm extension is available
echo "Ensuring pg_trgm extension..."
docker exec "$CONTAINER" psql -U "$USER" -d "$DB" -c "CREATE EXTENSION IF NOT EXISTS pg_trgm;" 2>/dev/null

# Ensure payload schema exists (the dump references it)
echo "Ensuring payload schema..."
docker exec "$CONTAINER" psql -U "$USER" -d "$DB" -c "CREATE SCHEMA IF NOT EXISTS payload;" 2>/dev/null

# Copy dump into container and restore
echo "Copying dump to container..."
docker cp "$DUMP" "$CONTAINER:/tmp/restore.sql.gz"

echo "Restoring database (this may take a minute)..."
docker exec "$CONTAINER" bash -c "gunzip -c /tmp/restore.sql.gz | psql -U $USER -d $DB --single-transaction -q" 2>&1

# Verify
echo ""
echo "=== Verification ==="
docker exec "$CONTAINER" psql -U "$USER" -d "$DB" -c "
  SELECT 'public.dogs' as table_name, count(*) as rows FROM public.dogs
  UNION ALL
  SELECT 'payload.dogs', count(*) FROM payload.dogs
  UNION ALL
  SELECT 'payload.dog_photos', count(*) FROM payload.dog_photos
  UNION ALL
  SELECT 'payload.articles', count(*) FROM payload.articles
  UNION ALL
  SELECT 'payload.users', count(*) FROM payload.users;
"

# Cleanup
docker exec "$CONTAINER" rm -f /tmp/restore.sql.gz

echo ""
echo "=== Restore complete ==="
echo "Database '$DB' restored in container '$CONTAINER'."
