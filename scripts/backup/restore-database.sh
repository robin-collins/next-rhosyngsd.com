#!/bin/bash
################################################################################
# Database Restore Script for rhosyngsd.com
#
# This script restores a PostgreSQL database from a compressed backup.
#
# Usage:
#   ./restore-database.sh [OPTIONS] <backup-file>
#
# Arguments:
#   backup-file       Path to the backup file (.sql.gz)
#
# Options:
#   --force           Skip confirmation prompt
#   --drop-db         Drop and recreate database (destructive!)
#   --help            Show this help message
#
# Environment Variables (required):
#   POSTGRES_DB       Database name (default: rhosyngsd)
#   POSTGRES_USER     Database user (default: rhosyn)
#   POSTGRES_PASSWORD Database password
#   POSTGRES_HOST     Database host (default: localhost)
#   POSTGRES_PORT     Database port (default: 5432)
#
# Examples:
#   # Basic restore with confirmation
#   ./restore-database.sh /backups/rhosyngsd_2024-01-15_120000.sql.gz
#
#   # Restore without confirmation
#   ./restore-database.sh --force /backups/rhosyngsd_2024-01-15_120000.sql.gz
#
#   # Complete database replacement (DANGEROUS!)
#   ./restore-database.sh --force --drop-db /backups/rhosyngsd_2024-01-15_120000.sql.gz
################################################################################

set -euo pipefail

# Configuration defaults
FORCE=false
DROP_DB=false
BACKUP_FILE=""

# Database defaults
POSTGRES_DB="${POSTGRES_DB:-rhosyngsd}"
POSTGRES_USER="${POSTGRES_USER:-rhosyn}"
POSTGRES_HOST="${POSTGRES_HOST:-localhost}"
POSTGRES_PORT="${POSTGRES_PORT:-5432}"

# Parse command line arguments
while [[ $# -gt 0 ]]; do
  case $1 in
    --force)
      FORCE=true
      shift
      ;;
    --drop-db)
      DROP_DB=true
      shift
      ;;
    --help)
      head -n 40 "$0" | grep "^#" | sed 's/^# \?//'
      exit 0
      ;;
    -*)
      echo "Unknown option: $1"
      echo "Use --help for usage information"
      exit 1
      ;;
    *)
      BACKUP_FILE="$1"
      shift
      ;;
  esac
done

# Validate required environment variables
if [[ -z "${POSTGRES_PASSWORD:-}" ]]; then
  echo "Error: POSTGRES_PASSWORD environment variable is required"
  exit 1
fi

# Validate backup file argument
if [[ -z "${BACKUP_FILE}" ]]; then
  echo "Error: Backup file argument is required"
  echo "Usage: $0 [OPTIONS] <backup-file>"
  exit 1
fi

# Check if backup file exists
if [[ ! -f "${BACKUP_FILE}" ]]; then
  echo "Error: Backup file not found: ${BACKUP_FILE}"
  exit 1
fi

# Get backup file info
BACKUP_SIZE=$(du -h "${BACKUP_FILE}" | cut -f1)
BACKUP_DATE=$(stat -c %y "${BACKUP_FILE}" | cut -d' ' -f1)

# Display warning and confirmation
echo "========================================"
echo "Database Restore"
echo "========================================"
echo "WARNING: This will restore the database from backup."
echo "All current data in the database will be replaced!"
echo ""
echo "Database: ${POSTGRES_DB}"
echo "Host: ${POSTGRES_HOST}:${POSTGRES_PORT}"
echo "Backup file: ${BACKUP_FILE}"
echo "Backup size: ${BACKUP_SIZE}"
echo "Backup date: ${BACKUP_DATE}"
echo ""

if [[ "${DROP_DB}" == "true" ]]; then
  echo "DROP DATABASE MODE: Database will be dropped and recreated!"
  echo ""
fi

# Confirmation prompt (unless --force is used)
if [[ "${FORCE}" != "true" ]]; then
  read -p "Are you sure you want to proceed? (yes/no): " -r
  echo
  if [[ ! $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
    echo "Restore cancelled."
    exit 0
  fi
fi

echo "----------------------------------------"
echo "Starting restore..."
RESTORE_START=$(date +%s)

# Drop and recreate database if requested
if [[ "${DROP_DB}" == "true" ]]; then
  echo "Dropping database ${POSTGRES_DB}..."

  # Connect to postgres database to drop the target database
  PGPASSWORD="${POSTGRES_PASSWORD}" psql \
    -h "${POSTGRES_HOST}" \
    -p "${POSTGRES_PORT}" \
    -U "${POSTGRES_USER}" \
    -d postgres \
    -c "DROP DATABASE IF EXISTS ${POSTGRES_DB};"

  echo "Recreating database ${POSTGRES_DB}..."
  PGPASSWORD="${POSTGRES_PASSWORD}" psql \
    -h "${POSTGRES_HOST}" \
    -p "${POSTGRES_PORT}" \
    -U "${POSTGRES_USER}" \
    -d postgres \
    -c "CREATE DATABASE ${POSTGRES_DB} WITH ENCODING='UTF8' LC_COLLATE='en_US.UTF-8' LC_CTYPE='en_US.UTF-8';"
fi

# Restore the backup
echo "Restoring backup from ${BACKUP_FILE}..."

# Decompress and restore
gunzip -c "${BACKUP_FILE}" | PGPASSWORD="${POSTGRES_PASSWORD}" psql \
  -h "${POSTGRES_HOST}" \
  -p "${POSTGRES_PORT}" \
  -U "${POSTGRES_USER}" \
  -d "${POSTGRES_DB}" \
  --set ON_ERROR_STOP=on \
  --quiet

RESTORE_END=$(date +%s)
RESTORE_DURATION=$((RESTORE_END - RESTORE_START))

# Verify restoration
echo "----------------------------------------"
echo "Verifying database connection..."
PGPASSWORD="${POSTGRES_PASSWORD}" psql \
  -h "${POSTGRES_HOST}" \
  -p "${POSTGRES_PORT}" \
  -U "${POSTGRES_USER}" \
  -d "${POSTGRES_DB}" \
  -c "\dt" > /dev/null

echo "----------------------------------------"
echo "Restore completed successfully"
echo "Duration: ${RESTORE_DURATION} seconds"
echo "----------------------------------------"

# Get table counts
echo "Database table summary:"
PGPASSWORD="${POSTGRES_PASSWORD}" psql \
  -h "${POSTGRES_HOST}" \
  -p "${POSTGRES_PORT}" \
  -U "${POSTGRES_USER}" \
  -d "${POSTGRES_DB}" \
  -c "SELECT schemaname, tablename, n_tup_ins as row_count FROM pg_stat_user_tables ORDER BY tablename;" \
  2>/dev/null || echo "Note: Could not retrieve table statistics"

echo "========================================"
echo "Database Restore Completed Successfully"
echo "========================================"
echo ""

exit 0
