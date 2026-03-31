#!/bin/bash
################################################################################
# Create a database snapshot from localhost PostgreSQL
#
# Usage:
#   ./create-snapshot.sh
#
# Reads credentials from .env.local (or set POSTGRES_* env vars).
# Output: rhosyngsd-full-YYYY-MM-DD.sql.gz in this directory.
################################################################################

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"

# Load env from .env.local if present
if [[ -f "$REPO_ROOT/.env.local" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "$REPO_ROOT/.env.local"
  set +a
fi

HOST="${POSTGRES_HOST:-localhost}"
PORT="${POSTGRES_PORT:-5432}"
DB="${POSTGRES_DB:-rhosyngsd}"
USER="${POSTGRES_USER:-rhosyn}"
DATE=$(date +%Y-%m-%d)
OUTFILE="$SCRIPT_DIR/rhosyngsd-full-${DATE}.sql.gz"

echo "=== Creating database snapshot ==="
echo "Source: $USER@$HOST:$PORT/$DB"
echo "Output: $OUTFILE"

PGPASSWORD="${POSTGRES_PASSWORD}" pg_dump \
  -h "$HOST" -p "$PORT" -U "$USER" -d "$DB" \
  --no-owner --no-privileges --clean --if-exists --create \
  | gzip > "$OUTFILE"

SIZE=$(ls -lh "$OUTFILE" | awk '{print $5}')
echo "Done. Snapshot: $OUTFILE ($SIZE)"
