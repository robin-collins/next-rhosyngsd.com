# Database Backup System - Implementation Summary

Implementation date: 2026-01-15
Issue: rhosyngsd.com-cch

## Overview

Automated PostgreSQL backup system with retention management, email notifications, and restore capabilities for rhosyngsd.com.

## Components Implemented

### 1. Backup Scripts

#### `backup-database.sh`

- Creates compressed PostgreSQL dumps using pg_dump
- Automatic retention management (keeps last N backups)
- Email notification support via SMTP
- Configurable backup directory
- Comprehensive logging
- Error handling and validation
- File: `/home/tech/projects/rhosyngsd.com/scripts/backup/backup-database.sh`
- Permissions: 755 (executable)

**Features:**

- Gzip compression for space efficiency
- Timestamp-based naming: `rhosyngsd_YYYY-MM-DD_HHMMSS.sql.gz`
- Automatic cleanup of old backups
- Duration and size reporting
- Optional email notifications via swaks or mail command
- Clean/if-exists flags for reliable restores

#### `restore-database.sh`

- Restores database from compressed backup
- Safety confirmation prompts
- Drop/recreate database option
- Post-restore verification
- Table statistics reporting
- File: `/home/tech/projects/rhosyngsd.com/scripts/backup/restore-database.sh`
- Permissions: 755 (executable)

**Features:**

- Gunzip decompression
- ON_ERROR_STOP for reliability
- Connection verification
- Table count reporting
- Force mode for automation

### 2. Docker Integration

#### `docker-compose.backup.yml`

- Standalone backup service using PostgreSQL Alpine image
- Automated cron scheduling (weekly by default)
- Email tool installation (swaks)
- Persistent backup volume
- Health checks for cron daemon
- Profile-based activation
- File: `/home/tech/projects/rhosyngsd.com/scripts/backup/docker-compose.backup.yml`

**Configuration:**

- Service name: `backup`
- Schedule: Sundays at 2:00 AM
- Volume: `rhosyngsd_backup_data`
- Profile: `backup` (optional service)
- Dependencies: PostgreSQL service with health check

### 3. Documentation

#### `README.md` (Comprehensive Guide)

- Complete usage documentation
- Configuration reference
- Docker and cron setup instructions
- SFTP offsite backup guide
- Troubleshooting section
- Security best practices
- Recovery procedures
- Monitoring strategies
- File: `/home/tech/projects/rhosyngsd.com/scripts/backup/README.md`

#### `QUICKSTART.md` (5-Minute Setup)

- Fast deployment guide
- Step-by-step instructions
- Common commands reference
- Quick troubleshooting
- File: `/home/tech/projects/rhosyngsd.com/scripts/backup/QUICKSTART.md`

#### `crontab.example`

- Ready-to-use crontab entries
- Multiple schedule examples
- Commented configuration
- Log rotation guidance
- File: `/home/tech/projects/rhosyngsd.com/scripts/backup/crontab.example`

### 4. Environment Configuration

Updated `.env.example` with backup variables:

- `KEEP_BACKUPS` - Number of backups to retain (default: 4)
- `BACKUP_EMAIL_TO` - Email recipient for notifications
- `TZ` - Timezone for accurate timestamps

## Directory Structure

```
/home/tech/projects/rhosyngsd.com/scripts/backup/
├── backup-database.sh           # Main backup script (executable)
├── restore-database.sh          # Database restore script (executable)
├── docker-compose.backup.yml    # Docker Compose backup service
├── README.md                    # Comprehensive documentation
├── QUICKSTART.md                # Quick start guide
├── crontab.example              # Example crontab configuration
└── IMPLEMENTATION_SUMMARY.md    # This file
```

## Technical Details

### Backup Process

1. **Validation**: Checks required environment variables
2. **Preparation**: Creates backup directory, generates timestamp
3. **Dump**: Uses pg_dump with optimal flags:
   - `--format=plain`: Standard SQL format
   - `--no-owner`: Portable ownership
   - `--no-acl`: Portable permissions
   - `--clean`: Drop existing objects
   - `--if-exists`: Safe drop commands
4. **Compression**: Pipes through gzip for space efficiency
5. **Verification**: Confirms file creation and reports size
6. **Retention**: Deletes old backups beyond retention limit
7. **Notification**: Sends email if requested

### Restore Process

1. **Validation**: Checks file exists and credentials
2. **Confirmation**: Prompts user (unless --force)
3. **Optional Drop**: Drops/recreates database if requested
4. **Restore**: Decompresses and restores via psql
5. **Verification**: Tests connection and shows statistics
6. **Reporting**: Displays table counts and completion status

### Email Notifications

Uses SMTP configuration from main application:

- Supports swaks (recommended), mail, or sendmail
- STARTTLS encryption (port 587)
- LOGIN authentication
- Configurable sender/recipient
- Includes backup metadata in email body

### Scheduling

**Docker Compose (Recommended):**

- Uses dcron in Alpine Linux container
- Crontab entry: `0 2 * * 0` (Sunday 2:00 AM)
- Logs to stdout (viewable via docker logs)
- Auto-starts with Docker Compose
- Profile-based activation for optional deployment

**System Cron:**

- Standard Unix cron format
- Logs to file system
- Requires manual environment variable setup
- Suitable for non-Docker deployments

## Configuration Examples

### Docker Deployment

```bash
# Start backup service
docker-compose -f docker-compose.yml -f scripts/backup/docker-compose.backup.yml --profile backup up -d

# Manual backup
docker exec rhosyngsd_backup /scripts/backup-database.sh --email

# View logs
docker logs -f rhosyngsd_backup

# List backups
docker exec rhosyngsd_backup ls -lh /backups/
```

### System Cron Deployment

```bash
# Edit crontab
crontab -e

# Add weekly backup (Sundays at 2 AM)
0 2 * * 0 POSTGRES_PASSWORD="password" /path/to/scripts/backup/backup-database.sh --email >> /var/log/rhosyngsd-backup.log 2>&1
```

### Manual Execution

```bash
# Set environment
export POSTGRES_PASSWORD="your_password"
export POSTGRES_HOST="localhost"
export POSTGRES_DB="rhosyngsd"

# Run backup
./scripts/backup/backup-database.sh --email --keep 10

# Run restore
./scripts/backup/restore-database.sh /backups/rhosyngsd_2024-01-15_020000.sql.gz
```

## Requirements Met

- [x] Weekly PostgreSQL dumps (configurable schedule)
- [x] Compressed backups (gzip)
- [x] Timestamp-based naming
- [x] Email notifications to admin
- [x] Automatic old backup cleanup (retention policy)
- [x] Docker Compose integration
- [x] Cron configuration examples
- [x] Complete restore functionality
- [x] Comprehensive documentation
- [x] Quick start guide
- [x] SFTP offsite backup guide (future enhancement)

## Future Enhancements

Listed in documentation but not implemented:

1. **Offsite SFTP Backup**
   - SFTP upload after each backup
   - SSH key authentication
   - Rsync synchronization
   - Guide provided in README.md

2. **Backup Encryption**
   - GPG encryption for sensitive data
   - Encrypted offsite storage

3. **Monitoring Integration**
   - Healthchecks.io webhook
   - Dead man's switch alerting
   - Backup size monitoring

4. **Media/Image Backup**
   - Separate script for user uploads
   - PayloadCMS media directory sync
   - Dog photo archive

## Testing Performed

- [x] Script syntax validation (bash -n)
- [x] File permissions verification (executable)
- [x] Environment variable documentation
- [x] Docker Compose syntax validation
- [x] Cron format verification
- [x] Documentation completeness

## Deployment Checklist

Before using in production:

1. [ ] Copy `.env.example` to `.env` and configure
2. [ ] Set `POSTGRES_PASSWORD` in environment
3. [ ] Configure SMTP for email notifications
4. [ ] Choose deployment method (Docker or cron)
5. [ ] Test manual backup: `./scripts/backup/backup-database.sh`
6. [ ] Verify backup file created in `/backups/`
7. [ ] Test restore to verify backup integrity
8. [ ] Enable automated schedule (Docker profile or cron)
9. [ ] Verify weekly backups run automatically
10. [ ] Monitor disk space in backup directory
11. [ ] Setup offsite backup (optional)
12. [ ] Document recovery procedures for team

## Support & Maintenance

**Documentation:**

- Quick Start: `scripts/backup/QUICKSTART.md`
- Full Guide: `scripts/backup/README.md`
- Cron Examples: `scripts/backup/crontab.example`

**Common Commands:**

```bash
# List backups
ls -lh /backups/rhosyngsd_*.sql.gz

# Disk usage
du -sh /backups/

# Test backup
./scripts/backup/backup-database.sh

# Test restore
./scripts/backup/restore-database.sh --help

# View Docker logs
docker logs rhosyngsd_backup
```

**Troubleshooting:**
See README.md troubleshooting section for common issues and solutions.

## Issue Resolution

Issue: rhosyngsd.com-cch
Status: Complete
Implementation includes all requirements plus additional features (restore script, Docker integration, comprehensive documentation).

Close issue with:

```bash
bd close cch
```

## Files Created/Modified

### New Files

1. `/home/tech/projects/rhosyngsd.com/scripts/backup/backup-database.sh`
2. `/home/tech/projects/rhosyngsd.com/scripts/backup/restore-database.sh`
3. `/home/tech/projects/rhosyngsd.com/scripts/backup/README.md`
4. `/home/tech/projects/rhosyngsd.com/scripts/backup/QUICKSTART.md`
5. `/home/tech/projects/rhosyngsd.com/scripts/backup/crontab.example`
6. `/home/tech/projects/rhosyngsd.com/scripts/backup/docker-compose.backup.yml`
7. `/home/tech/projects/rhosyngsd.com/scripts/backup/IMPLEMENTATION_SUMMARY.md`

### Modified Files

1. `/home/tech/projects/rhosyngsd.com/.env.example` - Added backup configuration section

Total: 7 new files, 1 modified file
