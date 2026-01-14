# Analytics Deployment Guide

This guide covers deploying Umami analytics for the Rhosyn German Shepherds website.

## Table of Contents

- [Quick Setup](#quick-setup)
- [Self-Hosted Deployment](#self-hosted-deployment)
- [External Umami Instance](#external-umami-instance)
- [Reverse Proxy Configuration](#reverse-proxy-configuration)
- [Security Best Practices](#security-best-practices)
- [Monitoring and Maintenance](#monitoring-and-maintenance)

## Quick Setup

### 1. Generate Secrets

```bash
# Generate Umami app secret (32+ characters)
openssl rand -hex 32

# Add to .env:
# UMAMI_APP_SECRET=<generated_secret>
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and set:

```bash
# Analytics Configuration
NEXT_PUBLIC_UMAMI_ENABLED=true
NEXT_PUBLIC_UMAMI_WEBSITE_ID=<get_from_dashboard>
NEXT_PUBLIC_UMAMI_SCRIPT_URL=/analytics/script.js
NEXT_PUBLIC_UMAMI_DOMAINS=rhosyngsd.com

# Umami database
UMAMI_DB=umami
UMAMI_APP_SECRET=<your_generated_secret>
```

### 3. Start Services

```bash
# Start with analytics profile
docker-compose --profile analytics up -d

# Verify services are running
docker-compose ps
```

### 4. Initial Setup

1. Access Umami at `http://localhost:3000` (internal)
2. Login with default credentials:
   - Username: `admin`
   - Password: `umami`
3. **IMPORTANT:** Change the admin password immediately
4. Create a new website:
   - Name: `Rhosyn German Shepherds`
   - Domain: `rhosyngsd.com`
5. Copy the Website ID
6. Update `.env` with the Website ID
7. Restart the web service:
   ```bash
   docker-compose restart web
   ```

## Self-Hosted Deployment

### Architecture

```
┌─────────────────┐
│   Reverse Proxy │  (Nginx/Caddy)
│  (Port 80/443)  │
└────────┬────────┘
         │
         ├──────────────────────────────┐
         │                              │
         ▼                              ▼
┌─────────────────┐          ┌──────────────────┐
│   Next.js Web   │          │  Umami Analytics │
│   (Port 3000)   │          │   (Port 3000)    │
└────────┬────────┘          └────────┬─────────┘
         │                            │
         ├────────────────────────────┤
         │                            │
         ▼                            ▼
┌──────────────────────────────────────────────┐
│          PostgreSQL Database                  │
│  - Main app DB: rhosyngsd                    │
│  - Analytics DB: umami                       │
└──────────────────────────────────────────────┘
```

### Docker Compose Setup

The `docker-compose.yml` already includes Umami with the `analytics` profile:

```bash
# Start everything including analytics
docker-compose --profile analytics up -d

# Stop analytics
docker-compose --profile analytics down

# View logs
docker-compose logs -f umami
```

### Database Initialization

Umami will automatically create its database schema on first run. Ensure the `umami` database exists:

```sql
-- Create Umami database (if not exists)
CREATE DATABASE umami;

-- Grant permissions
GRANT ALL PRIVILEGES ON DATABASE umami TO rhosyn;
```

Or let Docker handle it by updating `docker-compose.yml`:

```yaml
postgres:
  environment:
    # Add multiple database initialization
    POSTGRES_MULTIPLE_DATABASES: rhosyngsd,umami
```

## External Umami Instance

If you prefer to use Umami Cloud or another hosted instance:

### 1. Sign up for Umami Cloud

Visit [https://cloud.umami.is/](https://cloud.umami.is/) and create an account.

### 2. Create a Website

1. Add a new website in the Umami dashboard
2. Set domain to: `rhosyngsd.com`
3. Copy the Website ID and tracking script URL

### 3. Update Environment Variables

```bash
# Use external Umami instance
NEXT_PUBLIC_UMAMI_ENABLED=true
NEXT_PUBLIC_UMAMI_WEBSITE_ID=<website_id_from_dashboard>
NEXT_PUBLIC_UMAMI_SCRIPT_URL=https://analytics.umami.is/script.js
NEXT_PUBLIC_UMAMI_DOMAINS=rhosyngsd.com
```

### 4. Remove Self-Hosted Service

Comment out or remove the `umami` service from `docker-compose.yml`.

## Reverse Proxy Configuration

### Nginx

Add to your Nginx configuration:

```nginx
server {
    listen 443 ssl http2;
    server_name rhosyngsd.com;

    # SSL configuration...

    # Main application
    location / {
        proxy_pass http://web:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Umami analytics
    location /analytics/ {
        proxy_pass http://umami:3000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # Cache the tracking script
        location ~* ^/analytics/script\.js$ {
            proxy_pass http://umami:3000/script.js;
            proxy_cache_valid 200 1d;
            add_header Cache-Control "public, immutable";
        }
    }
}
```

### Caddy

Add to your `Caddyfile`:

```caddy
rhosyngsd.com {
    # Main application
    reverse_proxy web:3000

    # Umami analytics
    handle /analytics/* {
        reverse_proxy umami:3000 {
            header_up X-Real-IP {remote_host}
            header_up X-Forwarded-For {remote_host}
        }
    }

    # Cache tracking script
    @analytics path /analytics/script.js
    handle @analytics {
        header Cache-Control "public, max-age=86400, immutable"
        reverse_proxy umami:3000
    }
}
```

### Traefik

Add labels to `docker-compose.yml`:

```yaml
umami:
  labels:
    - "traefik.enable=true"
    - "traefik.http.routers.umami.rule=Host(`rhosyngsd.com`) && PathPrefix(`/analytics`)"
    - "traefik.http.routers.umami.entrypoints=websecure"
    - "traefik.http.routers.umami.tls.certresolver=letsencrypt"
    - "traefik.http.middlewares.umami-strip.stripprefix.prefixes=/analytics"
    - "traefik.http.routers.umami.middlewares=umami-strip"
```

## Security Best Practices

### 1. Change Default Credentials

**Immediately** after first login, change the admin password:

1. Go to Settings > Profile
2. Change password to a strong, unique password
3. Consider using a password manager

### 2. Restrict Admin Access

Create separate users for different team members instead of sharing admin credentials:

1. Go to Settings > Users
2. Create new users with appropriate roles
3. Use least-privilege principle

### 3. Database Security

Ensure PostgreSQL is not exposed publicly:

```yaml
postgres:
  # Only expose on internal network
  networks:
    - rhosyngsd_network
  # No ports mapping to host
```

### 4. Enable HTTPS

Always use HTTPS in production:

```bash
NEXT_PUBLIC_UMAMI_SCRIPT_URL=https://rhosyngsd.com/analytics/script.js
```

### 5. Rate Limiting

Add rate limiting to analytics endpoints in your reverse proxy:

**Nginx:**

```nginx
limit_req_zone $binary_remote_addr zone=analytics:10m rate=10r/s;

location /analytics/ {
    limit_req zone=analytics burst=20 nodelay;
    # ... rest of config
}
```

### 6. Backup Analytics Data

Regular backups of the Umami database:

```bash
#!/bin/bash
# backup-umami.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/umami"

docker exec rhosyngsd_postgres pg_dump -U rhosyn umami > \
  "$BACKUP_DIR/umami_$DATE.sql"

# Keep last 30 days
find "$BACKUP_DIR" -name "umami_*.sql" -mtime +30 -delete
```

Schedule with cron:

```bash
# Daily backup at 2 AM
0 2 * * * /path/to/backup-umami.sh
```

## Monitoring and Maintenance

### Health Checks

Monitor Umami health:

```bash
# Check if Umami is responding
curl -f http://localhost:3000/api/heartbeat

# Check from outside
curl -f https://rhosyngsd.com/analytics/api/heartbeat
```

Add to monitoring system (Prometheus, etc.):

```yaml
# prometheus.yml
scrape_configs:
  - job_name: 'umami'
    static_configs:
      - targets: ['umami:3000']
    metrics_path: '/api/heartbeat'
```

### Log Management

View Umami logs:

```bash
# Follow logs
docker-compose logs -f umami

# Last 100 lines
docker-compose logs --tail=100 umami

# Search for errors
docker-compose logs umami | grep ERROR
```

### Performance Optimization

#### 1. Database Optimization

```sql
-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_website_id ON event(website_id);
CREATE INDEX IF NOT EXISTS idx_created_at ON event(created_at);
CREATE INDEX IF NOT EXISTS idx_session_id ON event(session_id);
```

#### 2. Connection Pooling

Update Umami database connection:

```yaml
umami:
  environment:
    DATABASE_URL: postgresql://rhosyn:password@postgres:5432/umami?pool_size=10&connection_limit=20
```

#### 3. Cache Configuration

Configure caching in reverse proxy (see examples above).

### Updating Umami

```bash
# Pull latest image
docker-compose pull umami

# Recreate container
docker-compose --profile analytics up -d umami

# Verify update
docker exec rhosyngsd_umami cat package.json | grep version
```

### Troubleshooting

#### Analytics not tracking

1. **Check browser console:** Look for errors
2. **Verify script loading:** Check Network tab in DevTools
3. **Test tracking script:**
   ```bash
   curl -I https://rhosyngsd.com/analytics/script.js
   ```
4. **Check Umami logs:**
   ```bash
   docker-compose logs umami | grep ERROR
   ```

#### Database connection errors

```bash
# Check if database exists
docker exec rhosyngsd_postgres psql -U rhosyn -l | grep umami

# Verify connection
docker exec rhosyngsd_postgres psql -U rhosyn -d umami -c "SELECT 1"

# Check Umami environment
docker exec rhosyngsd_umami env | grep DATABASE
```

#### High memory usage

If Umami uses too much memory:

```yaml
umami:
  deploy:
    resources:
      limits:
        memory: 512M
      reservations:
        memory: 256M
```

## Production Checklist

Before going live:

- [ ] Generated secure `UMAMI_APP_SECRET`
- [ ] Changed default admin password
- [ ] Created website in Umami dashboard
- [ ] Updated `NEXT_PUBLIC_UMAMI_WEBSITE_ID`
- [ ] Configured reverse proxy for `/analytics`
- [ ] Verified HTTPS is enabled
- [ ] Tested tracking on staging environment
- [ ] Set up database backups
- [ ] Configured monitoring/alerts
- [ ] Documented admin credentials (secure location)
- [ ] Tested analytics on production domain

## Support

- [Umami Documentation](https://umami.is/docs)
- [Umami GitHub Issues](https://github.com/umami-software/umami/issues)
- [Umami Discord Community](https://discord.gg/umami)
