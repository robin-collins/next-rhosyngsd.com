# Backup System Quick Start

Get automated database backups running in 5 minutes.

## Step 1: Configure Environment Variables

Add these variables to your `.env` file (see `.env.example` for reference):

```bash
# Required
POSTGRES_PASSWORD=your_secure_password

# Backup settings (optional, defaults shown)
KEEP_BACKUPS=4
BACKUP_EMAIL_TO=admin@rhosyngsd.com
TZ=America/New_York

# SMTP already configured for newsletter/contact form
# Will be used for backup notifications if --email flag is used
```

## Step 2: Choose Your Deployment Method

### Option A: Docker Compose (Recommended)

Start the backup service with your existing stack:

```bash
# Start backup service
docker-compose -f docker-compose.yml -f scripts/backup/docker-compose.backup.yml --profile backup up -d

# Verify it's running
docker ps | grep rhosyngsd_backup

# View logs
docker logs -f rhosyngsd_backup

# Test manual backup
docker exec rhosyngsd_backup /scripts/backup-database.sh --email
```

The backup service will automatically run weekly (Sundays at 2:00 AM).

### Option B: System Cron

For non-Docker deployments:

```bash
# 1. Make scripts executable (already done)
chmod +x scripts/backup/*.sh

# 2. Test manual backup
export POSTGRES_PASSWORD="your_password"
./scripts/backup/backup-database.sh

# 3. Add to crontab
crontab -e

# Add this line for weekly backups (Sundays at 2 AM):
0 2 * * 0 POSTGRES_PASSWORD="your_password" /path/to/scripts/backup/backup-database.sh --email >> /var/log/rhosyngsd-backup.log 2>&1
```

## Step 3: Verify Backups

```bash
# List backups
ls -lh /backups/rhosyngsd_*.sql.gz

# Or with Docker:
docker exec rhosyngsd_postgres ls -lh /backups/rhosyngsd_*.sql.gz

# Check backup size
docker exec rhosyngsd_postgres du -sh /backups
```

## Step 4: Test Restore (Optional but Recommended)

```bash
# Restore to test database
docker exec -it rhosyngsd_backup /bin/sh

# Inside container:
export POSTGRES_DB=rhosyngsd_test
/scripts/restore-database.sh --force --drop-db /backups/rhosyngsd_*.sql.gz
```

## Quick Reference

### Manual Backup Commands

```bash
# Docker - Basic backup
docker exec rhosyngsd_backup /scripts/backup-database.sh

# Docker - Backup with email notification
docker exec rhosyngsd_backup /scripts/backup-database.sh --email

# Docker - Keep 10 backups instead of 4
docker exec rhosyngsd_backup /scripts/backup-database.sh --keep 10

# Native - Basic backup
POSTGRES_PASSWORD="..." ./scripts/backup/backup-database.sh
```

### View Backup Logs

```bash
# Docker service logs
docker logs rhosyngsd_backup

# Follow logs in real-time
docker logs -f rhosyngsd_backup

# System cron logs
tail -f /var/log/rhosyngsd-backup.log
```

### Restore Commands

```bash
# List available backups
ls /backups/rhosyngsd_*.sql.gz

# Restore latest backup (with confirmation)
./scripts/backup/restore-database.sh /backups/rhosyngsd_2024-01-15_020000.sql.gz

# Restore without confirmation
./scripts/backup/restore-database.sh --force /backups/rhosyngsd_latest.sql.gz
```

## Backup Schedule

By default, backups run:

- **When**: Every Sunday at 2:00 AM
- **Retention**: Last 4 backups (1 month for weekly)
- **Location**: `/backups/` directory (Docker volume: `rhosyngsd_backup_data`)
- **Naming**: `rhosyngsd_YYYY-MM-DD_HHMMSS.sql.gz`

## Customizing Schedule

Edit the cron expression in `docker-compose.backup.yml`:

```yaml
# Daily at 2 AM
echo '0 2 * * * /scripts/backup-database.sh --email' > /etc/crontabs/root

# Twice weekly (Sunday and Wednesday)
echo '0 2 * * 0,3 /scripts/backup-database.sh --email' > /etc/crontabs/root

# Monthly (1st of each month)
echo '0 2 1 * * /scripts/backup-database.sh --email' > /etc/crontabs/root
```

Then restart the backup service:

```bash
docker-compose --profile backup restart backup
```

## Monitoring

### Check Last Backup

```bash
# Most recent backup
docker exec rhosyngsd_backup ls -lth /backups/rhosyngsd_*.sql.gz | head -1

# All backups with sizes
docker exec rhosyngsd_backup du -h /backups/rhosyngsd_*.sql.gz
```

### Email Notifications

To receive email on every backup, ensure SMTP is configured and use the `--email` flag:

```yaml
# In docker-compose.backup.yml, change the cron line to:
echo '0 2 * * 0 /scripts/backup-database.sh --email' > /etc/crontabs/root
```

Email includes:

- Backup completion status
- File size and duration
- Number of backups retained
- Any errors encountered

## Troubleshooting

### Backup not running?

```bash
# Check if service is running
docker ps | grep backup

# Check cron is working
docker exec rhosyngsd_backup ps | grep crond

# View full logs
docker logs rhosyngsd_backup
```

### Out of disk space?

```bash
# Check disk usage
docker exec rhosyngsd_backup df -h /backups

# Reduce retention
docker exec rhosyngsd_backup /scripts/backup-database.sh --keep 2
```

### Email not sending?

```bash
# Test SMTP from container
docker exec rhosyngsd_backup apk add swaks
docker exec rhosyngsd_backup swaks --to admin@example.com \
  --from backup@rhosyngsd.com \
  --server "$SMTP_HOST" \
  --port 587 \
  --auth LOGIN \
  --auth-user "$SMTP_USER" \
  --auth-password "$SMTP_PASSWORD" \
  --tls
```

## Next Steps

1. Read full documentation: `scripts/backup/README.md`
2. Setup offsite backup (SFTP) for additional redundancy
3. Add backup monitoring (e.g., Healthchecks.io)
4. Document recovery procedures for your team
5. Schedule periodic restore tests

## Support

- Full documentation: [scripts/backup/README.md](./README.md)
- Docker guide: [DOCKER.md](../../DOCKER.md)
- Database schema: [reference/schema.sql](../../reference/schema.sql)
