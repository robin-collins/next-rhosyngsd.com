# Traefik & Scheduler Specification

**Last Updated:** 2026-01-15

This document provides comprehensive technical documentation for the Traefik reverse proxy configuration and the automated scheduler system used in the PPDB (Pampered Pooch Database) application.

---

## Table of Contents

1. [Overview](#1-overview)
2. [Traefik Reverse Proxy](#2-traefik-reverse-proxy)
3. [Scheduler Container](#3-scheduler-container)
4. [Automated Update System](#4-automated-update-system)
5. [Backup System](#5-backup-system)
6. [Email Notifications](#6-email-notifications)
7. [Security](#7-security)
8. [Environment Variables](#8-environment-variables)
9. [Troubleshooting](#9-troubleshooting)

---

## 1. Overview

The PPDB application uses a multi-container Docker architecture with two key infrastructure components:

1. **Traefik v3.6** - Reverse proxy handling SSL termination, routing, and IP-based access control
2. **Scheduler Container** - Sidecar container for automated tasks including backups, version checks, and update execution

### Architecture Diagram

```
                         ┌─────────────────────────────────────────────┐
                         │              Docker Host                    │
    Internet             │                                             │
        │                │  ┌─────────────┐       ┌──────────────┐    │
        │                │  │   Traefik   │       │   Scheduler  │    │
        └───────────────────►   :80/:443  │       │  (Cron Jobs) │    │
                         │  │             │       │              │    │
                         │  └──────┬──────┘       └──────┬───────┘    │
                         │         │                     │            │
                         │         │    ┌────────────────┘            │
                         │         │    │                             │
                         │         ▼    ▼                             │
                         │  ┌─────────────────┐                       │
                         │  │   next-ppdb     │                       │
                         │  │    :3000        │                       │
                         │  └────────┬────────┘                       │
                         │           │                                │
                         │           ▼                                │
                         │  ┌─────────────────┐   ┌────────────────┐ │
                         │  │     MySQL       │   │     Valkey     │ │
                         │  │     :3306       │   │     :6379      │ │
                         │  └─────────────────┘   └────────────────┘ │
                         └─────────────────────────────────────────────┘
```

---

## 2. Traefik Reverse Proxy

### 2.1 Configuration

Traefik is configured entirely through Docker labels and command-line arguments in `docker-compose.yml`.

**Source:** `docker-compose.yml:13-66`

### 2.2 Core Services

| Service           | Subdomain                  | Port     | Access        |
| ----------------- | -------------------------- | -------- | ------------- |
| Next.js App       | `next-ppdb.${DOMAIN_NAME}` | 3000     | IP-restricted |
| Traefik Dashboard | `traefik.${DOMAIN_NAME}`   | Internal | IP-restricted |
| phpMyAdmin        | `db.${DOMAIN_NAME}`        | 80       | IP-restricted |

### 2.3 SSL/TLS Configuration

Traefik uses Let's Encrypt with Cloudflare DNS challenge for automatic certificate management.

```yaml
# Certificate resolver configuration
- "--certificatesresolvers.myresolver.acme.dnschallenge=true"
- "--certificatesresolvers.myresolver.acme.dnschallenge.provider=cloudflare"
- "--certificatesresolvers.myresolver.acme.email=${ACME_EMAIL}"
- "--certificatesresolvers.myresolver.acme.storage=/acme/acme.json"
```

**Requirements:**

- `CF_DNS_API_TOKEN` - Cloudflare API token with Zone:DNS:Edit permissions
- `ACME_EMAIL` - Email for Let's Encrypt notifications

### 2.4 HTTPS Redirection

All HTTP traffic is automatically redirected to HTTPS:

```yaml
- "--entrypoints.web.http.redirections.entryPoint.to=websecure"
- "--entrypoints.web.http.redirections.entryPoint.scheme=https"
```

### 2.5 ACME Storage Initialization

A dedicated init container ensures the ACME storage file exists with correct permissions before Traefik starts:

**Source:** `docker-compose.yml:4-12`

```yaml
traefik-acme-init:
  image: alpine:3.20
  command: sh -c "mkdir -p /acme && touch /acme/acme.json && chmod 600 /acme/acme.json"
  volumes:
    - traefik_acme:/acme
```

### 2.6 IP Allowlisting

Access to all services is restricted by IP address. The allowlist includes:

| Range                | Description                                |
| -------------------- | ------------------------------------------ |
| `192.168.0.0/16`     | Private Class C networks                   |
| `10.0.0.0/8`         | Private Class A networks                   |
| `172.16.0.0/12`      | Private Class B networks                   |
| `180.150.119.230/32` | Specific external IP (customize as needed) |

**Configuration per service:**

```yaml
labels:
  - "traefik.http.routers.nextjs.middlewares=nextjs-ipallowlist"
  - "traefik.http.middlewares.nextjs-ipallowlist.ipallowlist.sourceRange=192.168.0.0/16,10.0.0.0/8,172.16.0.0/12,180.150.119.230/32"
```

### 2.7 Health Checks

Traefik includes built-in health checking:

```yaml
healthcheck:
  test: ["CMD", "traefik", "healthcheck", "--ping"]
  interval: 10s
  timeout: 5s
  retries: 15
  start_period: 10s
```

### 2.8 Docker Provider Configuration

```yaml
- "--providers.docker=true"
- "--providers.docker.network=web"
- "--providers.docker.exposedbydefault=false"
```

**Key behaviors:**

- Services must explicitly opt-in with `traefik.enable=true`
- All routed services must be on the `web` network
- The Docker socket is mounted read-only for security

---

## 3. Scheduler Container

### 3.1 Overview

The scheduler is a lightweight Alpine-based container that runs cron jobs for automated maintenance tasks.

**Source:** `docker/scheduler/Dockerfile`

### 3.2 Container Specifications

| Property        | Value                                                            |
| --------------- | ---------------------------------------------------------------- |
| Base Image      | `alpine:3.20`                                                    |
| Primary Process | `crond` (Alpine cron daemon)                                     |
| Timezone        | `TZ` environment variable (default: `Australia/Adelaide`)        |
| Health Check    | Custom script checking cron daemon, app connectivity, log access |

### 3.3 Installed Packages

| Package              | Purpose                                      |
| -------------------- | -------------------------------------------- |
| `curl`               | HTTP requests to Next.js API                 |
| `docker-cli`         | Docker commands (pull, restart, etc.)        |
| `docker-cli-compose` | Docker Compose operations for updates        |
| `logrotate`          | Log file rotation                            |
| `tzdata`             | Timezone support                             |
| `bash`               | Script execution                             |
| `msmtp`              | SMTP client for fallback email notifications |

### 3.4 Cron Schedule

**Source:** `docker/scheduler/crontab`

| Time (Local) | Script                   | Description                               |
| ------------ | ------------------------ | ----------------------------------------- |
| 7:00 PM      | `backup.sh`              | Pre-update backup (1 hour before updates) |
| 6:00 AM      | `version-check.sh`       | Morning version check                     |
| 12:00 PM     | `version-check.sh`       | Noon version check                        |
| 8:00 PM      | `execute-updates.sh`     | Execute approved updates                  |
| Every 15 min | `process-email-queue.sh` | Process queued emails                     |
| 12:00 AM     | `logrotate`              | Rotate log files                          |

### 3.5 Volume Mounts

| Host Path              | Container Path         | Mode | Purpose                        |
| ---------------------- | ---------------------- | ---- | ------------------------------ |
| `/var/run/docker.sock` | `/var/run/docker.sock` | `ro` | Docker socket access           |
| `./docker-compose.yml` | `/docker-compose.yml`  | `ro` | Container recreation           |
| `./.env`               | `/app/.env`            | `rw` | Version updates after upgrades |
| `ppdb_backups`         | `/backups`             | `rw` | Shared backup storage          |
| `scheduler_logs`       | `/var/log/scheduler`   | `rw` | Scheduler logs                 |

### 3.6 Health Check Script

**Source:** `docker/scheduler/healthcheck.sh`

The health check verifies:

1. `crond` process is running
2. Next.js app health endpoint is reachable
3. Log file is writable
4. Docker socket is accessible

---

## 4. Automated Update System

### 4.1 Update Workflow

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│ 6:00 AM     │    │ Admin       │    │ 8:00 PM     │    │ Health      │
│ Version     │───►│ Reviews &   │───►│ Execute     │───►│ Check &     │
│ Check       │    │ Approves    │    │ Update      │    │ Rollback    │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
      │                  │                  │                  │
      ▼                  ▼                  ▼                  ▼
 Creates PENDING    Status changes     Pulls image,      5 min timeout,
 update in Valkey   to APPROVED       recreates          auto-rollback
                                      container          on failure
```

### 4.2 Update States

| State      | Description                                | Next State             |
| ---------- | ------------------------------------------ | ---------------------- |
| `PENDING`  | New version detected, awaiting approval    | `APPROVED` or deleted  |
| `APPROVED` | Admin approved, scheduled for execution    | `EXECUTED` or `FAILED` |
| `EXECUTED` | Successfully updated                       | Moved to history       |
| `FAILED`   | Update failed (rollback may have occurred) | Moved to history       |

### 4.3 Version Check Process

**Source:** `docker/scheduler/scripts/version-check.sh`, `src/app/api/admin/version-check/route.ts`

1. Scheduler calls `POST /api/admin/version-check` with `SCHEDULER_API_KEY`
2. API fetches available tags from GitHub Container Registry
3. Determines next sequential version (no version skipping)
4. Creates `PENDING` update record in Valkey
5. Fetches release notes from GitHub Releases API
6. Creates in-app notification
7. Sends email notification to configured recipients

**Sequential Version Enforcement:**

The system enforces sequential updates. Valid transitions:

- Patch: `0.1.2` → `0.1.3`
- Minor: `0.1.x` → `0.2.0`
- Major: `0.x.x` → `1.0.0`

**Source:** `src/lib/ghcr.ts:157-226`

### 4.4 Update Approval

**Source:** `src/app/api/admin/updates/[id]/approve/route.ts`

1. Admin navigates to `/admin/updates` in web UI
2. Reviews release notes and version information
3. Clicks "Approve" button with approver name
4. Status changes to `APPROVED`
5. Confirmation notification and email sent
6. Update scheduled for 8:00 PM execution

### 4.5 Update Execution

**Source:** `docker/scheduler/scripts/execute-updates.sh`, `src/app/api/admin/updates/execute/route.ts`

**Execution Steps:**

1. Scheduler calls `POST /api/admin/updates/execute`
2. API validates approved update exists and target version is available
3. Returns execution instructions to scheduler
4. Scheduler authenticates with GHCR: `docker login ghcr.io`
5. Pulls new image: `docker pull ghcr.io/robin-collins/next-ppdb:${NEW_VERSION}`
6. Recreates container: `docker compose up -d --force-recreate next-ppdb`
7. Waits for health check (5-minute timeout)
8. On success:
   - Updates `APP_VERSION` in `.env` file
   - Reports success to API
   - App sends success email notification
9. On failure:
   - Initiates automatic rollback
   - Pulls previous image and recreates container
   - Reports failure with rollback details

### 4.6 Rollback Mechanism

**Source:** `docker/scheduler/scripts/execute-updates.sh:337-351`

If the health check fails within 5 minutes:

1. Pull the previous image (should exist locally)
2. Recreate container with previous version
3. Wait 2 minutes for rollback health check
4. Report result (success or double failure)

**Fallback Email Notifications:**

If the app is unreachable after update/rollback, the scheduler sends emails directly via `msmtp`:

- Success emails go to both `UPDATE_NOTIFICATION_EMAIL` and `DEVELOPER_NOTIFICATION_EMAIL`
- Failure emails go only to `DEVELOPER_NOTIFICATION_EMAIL`

### 4.7 Scheduler Self-Update

After successfully updating the main app, the scheduler updates itself:

1. Pulls new scheduler image: `ghcr.io/robin-collins/next-ppdb-scheduler:${NEW_VERSION}`
2. Spawns a separate "updater" container to perform the recreation
3. Updater runs `docker compose up -d --force-recreate scheduler`

This spawned container approach is necessary because:

- Docker kills all processes when stopping a container
- `nohup` and background processes don't survive container stop
- The updater container runs independently and auto-removes when done

**Source:** `docker/scheduler/scripts/execute-updates.sh:513-596`

### 4.8 State Storage (Valkey)

**Source:** `src/lib/update-store.ts`

Update state is stored in Valkey (Redis-compatible) with the following keys:

| Key                           | Type          | TTL     | Purpose                         |
| ----------------------------- | ------------- | ------- | ------------------------------- |
| `ppdb:update:current`         | String (JSON) | None    | Current pending/approved update |
| `ppdb:update:history`         | List          | 90 days | Update execution history        |
| `ppdb:update:rollback:backup` | String        | 7 days  | Backup path for rollback        |
| `ppdb:update:rollback:image`  | String        | 7 days  | Previous image for rollback     |
| `ppdb:update:last_check`      | String        | None    | Timestamp of last version check |
| `ppdb:app:version`            | String        | None    | Runtime application version     |

---

## 5. Backup System

### 5.1 Scheduled Backups

**Source:** `docker/scheduler/scripts/backup.sh`, `src/app/api/admin/scheduled-backup/route.ts`

**Schedule:** 7:00 PM daily (1 hour before updates)

**Process:**

1. Scheduler calls `POST /api/admin/scheduled-backup` with API key
2. API creates MySQL dump using `mysqldump`
3. Compresses dump to ZIP archive
4. Cleans up old backups (keeps last 5)
5. Creates in-app notification
6. Sends email with backup attached (if configured)

### 5.2 Backup Configuration

| Setting          | Value                                      |
| ---------------- | ------------------------------------------ |
| Storage Location | `/app/backups` (via `ppdb_backups` volume) |
| Retention        | 5 most recent backups                      |
| Compression      | ZIP (level 9)                              |
| File Naming      | `YYYYMMDD-HHMMSS-backup.zip`               |

### 5.3 Backup Options

The `mysqldump` command includes:

- `--single-transaction` - Consistent backup without locking
- `--routines` - Include stored procedures
- `--triggers` - Include triggers
- `--events` - Include scheduled events

---

## 6. Email Notifications

### 6.1 Notification Types

| Event             | Recipients                          | Source                 |
| ----------------- | ----------------------------------- | ---------------------- |
| Update Available  | `UPDATE_NOTIFICATION_EMAIL`         | `version_check`        |
| Update Approved   | Both                                | `version_check`        |
| Update Success    | Both                                | `update_execution`     |
| Update Failed     | `DEVELOPER_NOTIFICATION_EMAIL` only | `update_execution`     |
| Backup Success    | `BACKUP_NOTIFICATION_EMAIL`         | `backup`               |
| Backup Failed     | `BACKUP_NOTIFICATION_EMAIL`         | `backup`               |
| Scheduler Started | `DEVELOPER_NOTIFICATION_EMAIL`      | `startup_notification` |

### 6.2 Email Delivery Methods

**Primary:** Next.js app sends via `nodemailer` SMTP

**Fallback:** Scheduler sends via `msmtp` when app is unreachable

### 6.3 Email Queue

Failed emails are queued for retry via the `emailQueue` class in the Next.js application.

**Source:** `src/lib/email-queue.ts`

### 6.4 Startup Notification

When the scheduler container starts, it sends a test email to verify SMTP configuration.

**Source:** `docker/scheduler/scripts/startup-notification.sh`

---

## 7. Security

### 7.1 Scheduler Authentication

All scheduler-to-app API calls require the `SCHEDULER_API_KEY`:

```bash
curl -H "Authorization: Bearer $SCHEDULER_API_KEY" \
     http://next-ppdb:3000/api/admin/scheduled-backup
```

**Source:** `src/lib/scheduler-auth.ts`

**Requirements:**

- Minimum 32 characters
- Supports both `Bearer <token>` and raw token formats

### 7.2 GHCR Authentication

```bash
echo "$GHCR_TOKEN" | docker login ghcr.io -u robin-collins --password-stdin
```

**Required Token Scopes:**

- `read:packages` - To fetch available versions
- `write:packages` - To pull images (if private)

### 7.3 Docker Socket Security

The Docker socket is mounted read-only in both Traefik and Scheduler:

```yaml
- /var/run/docker.sock:/var/run/docker.sock:ro
```

### 7.4 Traefik Security Options

```yaml
security_opt:
  - no-new-privileges:true
```

### 7.5 TLS Certificate Handling

For SMTP connections, TLS certificate verification is disabled to handle hostname mismatches common on shared hosting:

```
tls_certcheck  off
```

---

## 8. Environment Variables

### 8.1 Traefik Variables

| Variable           | Required | Description                                   |
| ------------------ | -------- | --------------------------------------------- |
| `CF_DNS_API_TOKEN` | Yes      | Cloudflare API token for DNS challenge        |
| `ACME_EMAIL`       | Yes      | Email for Let's Encrypt notifications         |
| `DOMAIN_NAME`      | Yes      | Base domain for routing (e.g., `example.com`) |

### 8.2 Scheduler Variables

| Variable                       | Required | Default                   | Description                                         |
| ------------------------------ | -------- | ------------------------- | --------------------------------------------------- |
| `SCHEDULER_API_KEY`            | Yes      | -                         | Shared secret for API authentication                |
| `GHCR_TOKEN`                   | Yes      | -                         | GitHub PAT with `read:packages` scope               |
| `GHCR_REPOSITORY`              | No       | `robin-collins/next-ppdb` | Container repository path                           |
| `GHCR_IMAGE`                   | No       | Auto-derived              | Full image URL                                      |
| `APP_VERSION`                  | Yes      | -                         | Current application version                         |
| `TZ`                           | No       | `Australia/Sydney`        | Timezone for cron scheduling                        |
| `SMTP_HOST`                    | No       | -                         | SMTP server hostname                                |
| `SMTP_PORT`                    | No       | `587`                     | SMTP server port                                    |
| `SMTP_USER`                    | No       | -                         | SMTP username                                       |
| `SMTP_PASS`                    | No       | -                         | SMTP password                                       |
| `SMTP_FROM`                    | No       | `$SMTP_USER`              | From address for emails                             |
| `UPDATE_NOTIFICATION_EMAIL`    | No       | -                         | End user notification email                         |
| `DEVELOPER_NOTIFICATION_EMAIL` | No       | -                         | Developer/admin notification email                  |
| `BACKUP_NOTIFICATION_EMAIL`    | No       | -                         | Backup notification email                           |
| `GITHUB_TOKEN`                 | No       | -                         | GitHub PAT for release notes (increases rate limit) |

### 8.3 Application Variables (scheduler-relevant)

| Variable                  | Description                          |
| ------------------------- | ------------------------------------ |
| `NEXT_PUBLIC_APP_VERSION` | Build-time version (displayed in UI) |
| `VALKEY_HOST`             | Valkey/Redis host for update state   |
| `VALKEY_PORT`             | Valkey/Redis port                    |

---

## 9. Troubleshooting

### 9.1 Viewing Scheduler Logs

```bash
# View recent cron logs
docker exec ppdb-scheduler cat /var/log/scheduler/cron.log

# Follow logs in real-time
docker exec ppdb-scheduler tail -f /var/log/scheduler/cron.log

# View self-update logs
docker exec ppdb-scheduler cat /var/log/scheduler/self-update.log
```

### 9.2 Testing Scheduler Scripts Manually

```bash
# Enter the scheduler container
docker exec -it ppdb-scheduler /bin/bash

# Run version check
/scripts/version-check.sh

# Run backup
/scripts/backup.sh

# Check for approved updates
/scripts/execute-updates.sh
```

### 9.3 Common Issues

#### Version Check Fails with 401

**Cause:** GHCR token expired or missing `read:packages` scope

**Solution:** Generate new GitHub PAT with required scopes

#### Update Execution Fails at Health Check

**Cause:** New container not starting properly

**Solutions:**

1. Check container logs: `docker logs next-ppdb`
2. Verify database connectivity
3. Check for migration issues
4. Review environment variable interpolation

#### Emails Not Sending

**Cause:** SMTP configuration issues

**Solutions:**

1. Check `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`
2. For port 465, implicit TLS is used automatically
3. For port 587, STARTTLS is used
4. Check msmtp logs: `/var/log/scheduler/msmtp.log`

#### Rollback Fails

**Cause:** Previous image not available locally

**Solution:** Ensure previous version image exists:

```bash
docker images ghcr.io/robin-collins/next-ppdb
```

### 9.4 Health Check Debugging

```bash
# Test scheduler health check
docker exec ppdb-scheduler /healthcheck.sh

# Test app health endpoint
curl http://localhost:3000/api/health

# Test from within scheduler container
docker exec ppdb-scheduler curl -sf http://next-ppdb:3000/api/health
```

### 9.5 Traefik Debugging

```bash
# View Traefik logs
docker logs traefik

# Access Traefik dashboard (if IP allowed)
# https://traefik.${DOMAIN_NAME}/dashboard/

# Check active routes
docker exec traefik traefik healthcheck --ping
```

---

## Related Documentation

| Document                                                         | Description                       |
| ---------------------------------------------------------------- | --------------------------------- |
| [ARCHITECTURE.md](./ARCHITECTURE.md)                             | Overall system architecture       |
| [docker/scheduler/README.md](./docker/scheduler/README.md)       | Scheduler container documentation |
| [reference/DECISIONS.md](./reference/DECISIONS.md)               | Architectural decisions           |
| [docs/PRODUCTION_DEPLOYMENT.md](./docs/PRODUCTION_DEPLOYMENT.md) | Production deployment guide       |

---

## File References

| File                                               | Purpose                      |
| -------------------------------------------------- | ---------------------------- |
| `docker-compose.yml`                               | Main container orchestration |
| `docker/scheduler/Dockerfile`                      | Scheduler container build    |
| `docker/scheduler/crontab`                         | Cron job schedule            |
| `docker/scheduler/entrypoint.sh`                   | Container startup script     |
| `docker/scheduler/healthcheck.sh`                  | Health check script          |
| `docker/scheduler/scripts/version-check.sh`        | Version check automation     |
| `docker/scheduler/scripts/execute-updates.sh`      | Update execution script      |
| `docker/scheduler/scripts/backup.sh`               | Backup trigger script        |
| `docker/scheduler/scripts/startup-notification.sh` | Startup email test           |
| `src/lib/scheduler-auth.ts`                        | API authentication           |
| `src/lib/update-store.ts`                          | Valkey state management      |
| `src/lib/ghcr.ts`                                  | GHCR API client              |
| `src/lib/github-releases.ts`                       | GitHub Releases API client   |
| `src/app/api/admin/version-check/route.ts`         | Version check endpoint       |
| `src/app/api/admin/updates/execute/route.ts`       | Update execution endpoint    |
| `src/app/api/admin/updates/[id]/approve/route.ts`  | Update approval endpoint     |
| `src/app/api/admin/updates/pending/route.ts`       | Pending updates endpoint     |
| `src/app/api/admin/scheduled-backup/route.ts`      | Scheduled backup endpoint    |

---

## Addendum: Complete File Reference List

All files referenced in this document with full paths relative to the project root (`/home/tech/projects/next-ppdb/`):

### Docker & Container Configuration

```
docker-compose.yml
.env
```

### Scheduler Container Files

```
docker/scheduler/Dockerfile
docker/scheduler/README.md
docker/scheduler/crontab
docker/scheduler/entrypoint.sh
docker/scheduler/healthcheck.sh
docker/scheduler/logrotate.conf
docker/scheduler/scripts/version-check.sh
docker/scheduler/scripts/execute-updates.sh
docker/scheduler/scripts/backup.sh
docker/scheduler/scripts/startup-notification.sh
docker/scheduler/scripts/process-email-queue.sh
```

### Application Library Files

```
src/lib/scheduler-auth.ts
src/lib/update-store.ts
src/lib/update-store-fallback.ts
src/lib/ghcr.ts
src/lib/github-releases.ts
src/lib/email.ts
src/lib/email-queue.ts
src/lib/email-templates.ts
src/lib/notification-store.ts
src/lib/config.ts
src/lib/logger.ts
src/lib/mysql-utils.ts
```

### API Route Handlers

```
src/app/api/admin/version-check/route.ts
src/app/api/admin/updates/execute/route.ts
src/app/api/admin/updates/pending/route.ts
src/app/api/admin/updates/[id]/route.ts
src/app/api/admin/updates/[id]/approve/route.ts
src/app/api/admin/scheduled-backup/route.ts
src/app/api/admin/backup/route.ts
src/app/api/admin/backup/download/[filename]/route.ts
src/app/api/admin/notifications/route.ts
src/app/api/admin/notifications/[id]/route.ts
src/app/api/health/route.ts
```

### Test Files

```
e2e/scheduler.spec.ts
```

### Related Documentation

```
ARCHITECTURE.md
reference/DECISIONS.md
docs/PRODUCTION_DEPLOYMENT.md
```
