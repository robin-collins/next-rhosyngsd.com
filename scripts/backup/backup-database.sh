#!/bin/bash
################################################################################
# Database Backup Script for rhosyngsd.com
#
# This script creates a compressed PostgreSQL backup and manages retention.
#
# Usage:
#   ./backup-database.sh [OPTIONS]
#
# Options:
#   --email           Send email notification after backup
#   --keep N          Keep last N backups (default: 4)
#   --backup-dir DIR  Specify backup directory (default: /backups)
#
# Environment Variables (required):
#   POSTGRES_DB       Database name (default: rhosyngsd)
#   POSTGRES_USER     Database user (default: rhosyn)
#   POSTGRES_PASSWORD Database password
#   POSTGRES_HOST     Database host (default: localhost)
#   POSTGRES_PORT     Database port (default: 5432)
#
# Optional Email Variables:
#   SMTP_HOST         SMTP server hostname
#   SMTP_PORT         SMTP port (default: 587)
#   SMTP_USER         SMTP username
#   SMTP_PASSWORD     SMTP password
#   SMTP_FROM         From email address
#   BACKUP_EMAIL_TO   Email address for notifications
################################################################################

set -euo pipefail

# Configuration defaults
BACKUP_DIR="${BACKUP_DIR:-/backups}"
KEEP_BACKUPS="${KEEP_BACKUPS:-4}"
SEND_EMAIL=false

# Database defaults
POSTGRES_DB="${POSTGRES_DB:-rhosyngsd}"
POSTGRES_USER="${POSTGRES_USER:-rhosyn}"
POSTGRES_HOST="${POSTGRES_HOST:-localhost}"
POSTGRES_PORT="${POSTGRES_PORT:-5432}"

# Parse command line arguments
while [[ $# -gt 0 ]]; do
  case $1 in
    --email)
      SEND_EMAIL=true
      shift
      ;;
    --keep)
      KEEP_BACKUPS="$2"
      shift 2
      ;;
    --backup-dir)
      BACKUP_DIR="$2"
      shift 2
      ;;
    --help)
      head -n 30 "$0" | grep "^#" | sed 's/^# \?//'
      exit 0
      ;;
    *)
      echo "Unknown option: $1"
      echo "Use --help for usage information"
      exit 1
      ;;
  esac
done

# Validate required environment variables
if [[ -z "${POSTGRES_PASSWORD:-}" ]]; then
  echo "Error: POSTGRES_PASSWORD environment variable is required"
  exit 1
fi

# Generate timestamp and backup filename
DATE=$(date +%Y-%m-%d_%H%M%S)
BACKUP_FILE="rhosyngsd_${DATE}.sql.gz"
BACKUP_PATH="${BACKUP_DIR}/${BACKUP_FILE}"

# Create backup directory if it doesn't exist
mkdir -p "${BACKUP_DIR}"

# Log start
echo "========================================"
echo "Database Backup Started"
echo "========================================"
echo "Date: $(date)"
echo "Database: ${POSTGRES_DB}"
echo "Host: ${POSTGRES_HOST}:${POSTGRES_PORT}"
echo "Backup file: ${BACKUP_FILE}"
echo "----------------------------------------"

# Create the backup
echo "Creating backup..."
BACKUP_START=$(date +%s)

PGPASSWORD="${POSTGRES_PASSWORD}" pg_dump \
  -h "${POSTGRES_HOST}" \
  -p "${POSTGRES_PORT}" \
  -U "${POSTGRES_USER}" \
  -d "${POSTGRES_DB}" \
  --format=plain \
  --no-owner \
  --no-acl \
  --clean \
  --if-exists \
  | gzip > "${BACKUP_PATH}"

BACKUP_END=$(date +%s)
BACKUP_DURATION=$((BACKUP_END - BACKUP_START))

# Verify backup was created
if [[ ! -f "${BACKUP_PATH}" ]]; then
  echo "Error: Backup file was not created"
  exit 1
fi

# Get backup size
BACKUP_SIZE=$(du -h "${BACKUP_PATH}" | cut -f1)

echo "----------------------------------------"
echo "Backup created successfully"
echo "Size: ${BACKUP_SIZE}"
echo "Duration: ${BACKUP_DURATION} seconds"
echo "Path: ${BACKUP_PATH}"
echo "----------------------------------------"

# Clean up old backups
echo "Cleaning up old backups (keeping last ${KEEP_BACKUPS})..."
DELETED_COUNT=0

# List all backup files, sorted by modification time (newest first)
# Delete all except the newest N files
ls -t "${BACKUP_DIR}"/rhosyngsd_*.sql.gz 2>/dev/null | tail -n +$((KEEP_BACKUPS + 1)) | while read -r old_backup; do
  echo "Deleting old backup: $(basename "$old_backup")"
  rm -f "$old_backup"
  DELETED_COUNT=$((DELETED_COUNT + 1))
done

if [[ $DELETED_COUNT -gt 0 ]]; then
  echo "Deleted ${DELETED_COUNT} old backup(s)"
else
  echo "No old backups to delete"
fi

# List current backups
echo "----------------------------------------"
echo "Current backups:"
ls -lh "${BACKUP_DIR}"/rhosyngsd_*.sql.gz 2>/dev/null | awk '{print $9, "("$5")"}'
echo "----------------------------------------"

# Send email notification if requested
if [[ "${SEND_EMAIL}" == "true" ]]; then
  if [[ -z "${SMTP_HOST:-}" ]] || [[ -z "${BACKUP_EMAIL_TO:-}" ]]; then
    echo "Warning: Email notification requested but SMTP_HOST or BACKUP_EMAIL_TO not configured"
  else
    echo "Sending email notification..."

    # Prepare email content
    SUBJECT="Database Backup Successful - rhosyngsd.com - ${DATE}"
    BODY="Database backup completed successfully.

Database: ${POSTGRES_DB}
Host: ${POSTGRES_HOST}
Backup file: ${BACKUP_FILE}
Size: ${BACKUP_SIZE}
Duration: ${BACKUP_DURATION} seconds
Timestamp: $(date)

Current backups retained: ${KEEP_BACKUPS}

This is an automated notification from the rhosyngsd.com backup system."

    # Send email using swaks (simple SMTP client)
    # If swaks is not installed, try using sendmail or mail command
    if command -v swaks &> /dev/null; then
      echo "$BODY" | swaks \
        --to "${BACKUP_EMAIL_TO}" \
        --from "${SMTP_FROM:-backup@rhosyngsd.com}" \
        --server "${SMTP_HOST}" \
        --port "${SMTP_PORT:-587}" \
        --auth LOGIN \
        --auth-user "${SMTP_USER}" \
        --auth-password "${SMTP_PASSWORD}" \
        --tls \
        --subject "${SUBJECT}" \
        --body -
      echo "Email notification sent to ${BACKUP_EMAIL_TO}"
    elif command -v mail &> /dev/null; then
      echo "$BODY" | mail -s "${SUBJECT}" "${BACKUP_EMAIL_TO}"
      echo "Email notification sent to ${BACKUP_EMAIL_TO}"
    else
      echo "Warning: No email client found (swaks, mail). Skipping email notification."
    fi
  fi
fi

# Log completion
echo "========================================"
echo "Database Backup Completed Successfully"
echo "========================================"
echo ""

exit 0
