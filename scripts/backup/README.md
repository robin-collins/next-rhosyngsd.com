# Database Backup System

Automated PostgreSQL backup solution for rhosyngsd.com with retention management, email notifications, and restore capabilities.

## Overview

This backup system provides:

- Automated PostgreSQL database dumps (compressed with gzip)
- Configurable retention policy (default: keep last 4 backups)
- Email notifications on backup completion
- Easy restore from any backup
- Support for both Docker and native PostgreSQL

## Files

- `backup-database.sh` - Creates compressed database backups
- `restore-database.sh` - Restores database from backup
- `README.md` - This documentation

## Quick Start

### 1. Make scripts executable

```bash
chmod +x scripts/backup/backup-database.sh
chmod +x scripts/backup/restore-database.sh
```

### 2. Run a manual backup

```bash
# Using Docker (recommended for production)
docker exec rhosyngsd_postgres /bin/bash -c \
  "POSTGRES_PASSWORD=\$POSTGRES_PASSWORD /app/scripts/backup/backup-database.sh"

# Using native PostgreSQL
export POSTGRES_PASSWORD="your_password"
./scripts/backup/backup-database.sh
```

### 3. Setup automated weekly backups

See [Automated Backups](#automated-backups) section below.

## Configuration

### Environment Variables

The scripts use the following environment variables:

**Required:**

- `POSTGRES_PASSWORD` - Database password

**Database Connection (with defaults):**

- `POSTGRES_DB` - Database name (default: `rhosyngsd`)
- `POSTGRES_USER` - Database user (default: `rhosyn`)
- `POSTGRES_HOST` - Database host (default: `localhost`)
- `POSTGRES_PORT` - Database port (default: `5432`)

**Backup Configuration:**

- `BACKUP_DIR` - Directory for backups (default: `/backups`)
- `KEEP_BACKUPS` - Number of backups to retain (default: `4`)

**Email Notifications (optional):**

- `SMTP_HOST` - SMTP server hostname
- `SMTP_PORT` - SMTP port (default: `587`)
- `SMTP_USER` - SMTP username
- `SMTP_PASSWORD` - SMTP password
- `SMTP_FROM` - From email address
- `BACKUP_EMAIL_TO` - Recipient email for notifications

## Usage

### Backup Script

```bash
./scripts/backup/backup-database.sh [OPTIONS]
```

**Options:**

- `--email` - Send email notification after backup
- `--keep N` - Keep last N backups (default: 4)
- `--backup-dir DIR` - Specify backup directory
- `--help` - Show help message

**Examples:**

```bash
# Basic backup
./scripts/backup/backup-database.sh

# Backup with email notification
./scripts/backup/backup-database.sh --email

# Keep last 10 backups
./scripts/backup/backup-database.sh --keep 10

# Custom backup directory
./scripts/backup/backup-database.sh --backup-dir /mnt/backups
```

### Restore Script

```bash
./scripts/backup/restore-database.sh [OPTIONS] <backup-file>
```

**Options:**

- `--force` - Skip confirmation prompt
- `--drop-db` - Drop and recreate database (destructive!)
- `--help` - Show help message

**Examples:**

```bash
# Restore with confirmation prompt
./scripts/backup/restore-database.sh /backups/rhosyngsd_2024-01-15_120000.sql.gz

# Restore without confirmation
./scripts/backup/restore-database.sh --force /backups/rhosyngsd_2024-01-15_120000.sql.gz

# Complete database replacement (DANGEROUS!)
./scripts/backup/restore-database.sh --force --drop-db /backups/rhosyngsd_2024-01-15_120000.sql.gz
```

## Automated Backups

### Using Docker Compose (Recommended)

Add a backup service to `docker-compose.yml`:

```yaml
  backup:
    image: postgres:16-alpine
    container_name: rhosyngsd_backup
    depends_on:
      - postgres
    environment:
      POSTGRES_DB: ${POSTGRES_DB:-rhosyngsd}
      POSTGRES_USER: ${POSTGRES_USER:-rhosyn}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_HOST: postgres
      BACKUP_DIR: /backups
      KEEP_BACKUPS: 4
      # Optional: Email notifications
      SMTP_HOST: ${SMTP_HOST}
      SMTP_PORT: ${SMTP_PORT:-587}
      SMTP_USER: ${SMTP_USER}
      SMTP_PASSWORD: ${SMTP_PASSWORD}
      SMTP_FROM: ${SMTP_FROM:-backup@rhosyngsd.com}
      BACKUP_EMAIL_TO: ${BACKUP_EMAIL_TO:-admin@rhosyngsd.com}
    volumes:
      - ./scripts/backup:/scripts:ro
      - backup_data:/backups
    command: >
      sh -c "
        apk add --no-cache dcron &&
        echo '0 2 * * 0 /scripts/backup-database.sh --email' > /etc/crontabs/root &&
        crond -f -l 2
      "
    networks:
      - rhosyngsd_network
    profiles:
      - backup

volumes:
  backup_data:
    name: rhosyngsd_backup_data
```

Then run with:

```bash
# Start backup service
docker-compose --profile backup up -d

# View backup logs
docker logs -f rhosyngsd_backup

# Trigger manual backup
docker exec rhosyngsd_backup /scripts/backup-database.sh --email
```

### Using System Cron (Alternative)

For non-Docker deployments or local development:

1. Edit crontab:

```bash
crontab -e
```

2. Add weekly backup (Sundays at 2 AM):

```cron
# Weekly database backup for rhosyngsd.com
0 2 * * 0 POSTGRES_PASSWORD="your_password" /path/to/scripts/backup/backup-database.sh --email >> /var/log/rhosyngsd-backup.log 2>&1
```

3. Verify cron entry:

```bash
crontab -l
```

### Scheduling Options

**Weekly (Recommended):**

```cron
0 2 * * 0   # Every Sunday at 2:00 AM
```

**Daily:**

```cron
0 2 * * *   # Every day at 2:00 AM
```

**Twice Weekly:**

```cron
0 2 * * 0,3 # Every Sunday and Wednesday at 2:00 AM
```

**Monthly:**

```cron
0 2 1 * *   # First day of every month at 2:00 AM
```

## Backup File Naming

Backups are named with timestamps:

```
rhosyngsd_YYYY-MM-DD_HHMMSS.sql.gz
```

Examples:

- `rhosyngsd_2024-01-15_020000.sql.gz` (Sunday, Jan 15, 2024 at 2:00 AM)
- `rhosyngsd_2024-01-22_020000.sql.gz` (Sunday, Jan 22, 2024 at 2:00 AM)

## Retention Policy

By default, the system keeps the **last 4 backups** and automatically deletes older ones.

For weekly backups, this provides:

- 4 weeks of backup history
- Automatic cleanup (no manual intervention)

Adjust retention with `--keep` flag or `KEEP_BACKUPS` environment variable.

## Docker Integration

### Running Backups in Docker

```bash
# Manual backup
docker exec rhosyngsd_postgres pg_dump -U rhosyn rhosyngsd | gzip > backup.sql.gz

# Using the backup script
docker exec -e POSTGRES_PASSWORD="$POSTGRES_PASSWORD" rhosyngsd_postgres \
  /app/scripts/backup/backup-database.sh

# Restore from backup
gunzip < backup.sql.gz | docker exec -i rhosyngsd_postgres \
  psql -U rhosyn -d rhosyngsd
```

### Accessing Backups from Host

Mount a volume to access backups from the host system:

```yaml
services:
  postgres:
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./backups:/backups # Access backups on host
```

## Email Notifications

When email is enabled (`--email` flag), notifications include:

- Backup completion status
- Database name and host
- Backup file name and size
- Duration
- Number of backups retained

### Requirements

The script supports multiple email clients:

1. **swaks** (recommended) - Install with: `apk add swaks` (Alpine) or `apt install swaks` (Debian)
2. **mail** - Standard Unix mail command
3. Falls back gracefully if no email client is available

### Configuration

Set these environment variables:

```bash
export SMTP_HOST="smtp.gmail.com"
export SMTP_PORT="587"
export SMTP_USER="your-email@gmail.com"
export SMTP_PASSWORD="your-app-password"
export SMTP_FROM="backup@rhosyngsd.com"
export BACKUP_EMAIL_TO="admin@rhosyngsd.com"
```

## Offsite Backup (SFTP)

For additional redundancy, backups can be automatically copied to an offsite SFTP server.

### Setup SFTP Backups

1. Install SFTP client:

```bash
apk add openssh-client  # Alpine
apt install openssh-client  # Debian
```

2. Configure SSH key authentication:

```bash
# Generate SSH key (if needed)
ssh-keygen -t ed25519 -f ~/.ssh/backup_key -C "rhosyngsd-backup"

# Copy public key to SFTP server
ssh-copy-id -i ~/.ssh/backup_key user@sftp.example.com
```

3. Create SFTP upload script:

```bash
#!/bin/bash
# scripts/backup/sftp-upload.sh

SFTP_HOST="sftp.example.com"
SFTP_USER="backup-user"
SFTP_PATH="/backups/rhosyngsd"
BACKUP_FILE="$1"

# Upload to SFTP
sftp -i ~/.ssh/backup_key "${SFTP_USER}@${SFTP_HOST}" << EOF
cd ${SFTP_PATH}
put ${BACKUP_FILE}
bye
EOF

echo "Backup uploaded to ${SFTP_HOST}:${SFTP_PATH}"
```

4. Modify backup script to call SFTP upload:

```bash
./scripts/backup/backup-database.sh --email
./scripts/backup/sftp-upload.sh /backups/rhosyngsd_*.sql.gz
```

### Alternative: Rsync over SSH

```bash
# Sync backups to remote server
rsync -avz -e "ssh -i ~/.ssh/backup_key" \
  /backups/ \
  backup-user@backup-server.com:/backups/rhosyngsd/
```

## Monitoring and Verification

### Check Backup Status

```bash
# List all backups
ls -lh /backups/rhosyngsd_*.sql.gz

# Check backup size trend
du -h /backups/rhosyngsd_*.sql.gz

# Verify most recent backup
gunzip -t /backups/rhosyngsd_*.sql.gz | tail -1
```

### Test Restore Process

Periodically test restore to ensure backups are valid:

```bash
# Restore to a test database
export POSTGRES_DB="rhosyngsd_test"
./scripts/backup/restore-database.sh --force --drop-db /backups/rhosyngsd_latest.sql.gz
```

### Log Monitoring

Monitor backup logs for issues:

```bash
# Docker logs
docker logs rhosyngsd_backup

# System cron logs
tail -f /var/log/cron.log
grep backup /var/log/syslog
```

## Troubleshooting

### Permission Denied

```bash
# Make scripts executable
chmod +x scripts/backup/*.sh

# Check file ownership
ls -l scripts/backup/
```

### Docker Volume Access

```bash
# Check if backup directory exists in container
docker exec rhosyngsd_postgres ls -la /backups

# Create directory if missing
docker exec rhosyngsd_postgres mkdir -p /backups
```

### Connection Refused

Check database connection:

```bash
docker exec rhosyngsd_postgres pg_isready -U rhosyn -d rhosyngsd
```

### Out of Disk Space

Monitor disk usage:

```bash
# Check available space
df -h /backups

# Reduce retention period
KEEP_BACKUPS=2 ./scripts/backup/backup-database.sh
```

### Email Not Sending

Test SMTP configuration:

```bash
# Install swaks
apk add swaks

# Test email
swaks --to admin@example.com \
  --from backup@rhosyngsd.com \
  --server smtp.gmail.com \
  --port 587 \
  --auth LOGIN \
  --auth-user your-email@gmail.com \
  --auth-password your-password \
  --tls
```

## Security Best Practices

1. **Never commit passwords to git**
   - Use environment variables
   - Use `.env` files (add to `.gitignore`)

2. **Restrict backup file permissions**

   ```bash
   chmod 600 /backups/*.sql.gz
   ```

3. **Use SSH keys for SFTP** (not passwords)

4. **Encrypt backups for offsite storage**

   ```bash
   # Encrypt before upload
   gpg --symmetric --cipher-algo AES256 backup.sql.gz
   ```

5. **Regularly test restore procedures**

6. **Monitor backup completion**
   - Setup email notifications
   - Use monitoring tools (e.g., UptimeRobot, Healthchecks.io)

## Recovery Procedures

### Scenario 1: Restore Latest Backup

```bash
# Find latest backup
LATEST_BACKUP=$(ls -t /backups/rhosyngsd_*.sql.gz | head -1)

# Restore
./scripts/backup/restore-database.sh --force "$LATEST_BACKUP"
```

### Scenario 2: Restore Specific Date

```bash
# List available backups
ls /backups/rhosyngsd_*.sql.gz

# Restore specific backup
./scripts/backup/restore-database.sh /backups/rhosyngsd_2024-01-15_020000.sql.gz
```

### Scenario 3: Complete Database Rebuild

```bash
# Drop and recreate database from backup
./scripts/backup/restore-database.sh --force --drop-db /backups/rhosyngsd_latest.sql.gz
```

## Backup Checklist

Before going to production, verify:

- [ ] Backup script runs successfully
- [ ] Backups are compressed and saved
- [ ] Old backups are cleaned up (retention works)
- [ ] Email notifications are sent
- [ ] Restore process works correctly
- [ ] Automated schedule is configured (cron or Docker)
- [ ] Disk space is monitored
- [ ] Offsite backup is configured (optional)
- [ ] Recovery procedures are documented
- [ ] Team knows how to restore from backup

## Support

For issues or questions:

- Check logs: `docker logs rhosyngsd_backup`
- Review troubleshooting section above
- Contact: tech@rhosyngsd.com

## Related Documentation

- [Docker Setup](../../DOCKER.md)
- [Database Schema](../../reference/schema.sql)
- [Project Specification](../../SPEC.md)
