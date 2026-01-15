# Docker Setup Guide

This document explains how to run the rhosyngsd.com application using Docker Compose.

## Prerequisites

- Docker Engine 20.10 or later
- Docker Compose 2.0 or later
- Minimum 2GB RAM available for containers
- Ports 3000, 5432, and 6379 available (development only)

## Quick Start

### Development Mode

1. **Copy environment template**

   ```bash
   cp .env.example .env
   ```

2. **Edit `.env` file with your configuration**
   - Set a secure `POSTGRES_PASSWORD`
   - Set a 32+ character `PAYLOAD_SECRET`
   - Configure SMTP settings for email functionality

3. **Start all services**

   ```bash
   docker-compose up
   ```

   This automatically uses `docker-compose.override.yml` for development, which:
   - Maps ports to localhost (3000, 5432, 6379)
   - Enables hot reload for code changes
   - Mounts source code as volumes
   - Uses development build target

4. **Access the application**
   - Web: http://localhost:3000
   - PostgreSQL: localhost:5432
   - ValKey: localhost:6379

### Production Mode

1. **Prepare environment**

   ```bash
   cp .env.example .env
   # Edit .env with production values
   ```

2. **Start services (without overrides)**

   ```bash
   docker-compose -f docker-compose.yml up -d
   ```

3. **View logs**
   ```bash
   docker-compose logs -f web
   ```

## Services

### Web Application (Next.js 16)

- **Container**: `rhosyngsd_web`
- **Image**: Built from local Dockerfile
- **Port**: 3000 (development only)
- **Dependencies**: postgres, valkey
- **Health check**: HTTP GET to `/api/health`

### PostgreSQL 16

- **Container**: `rhosyngsd_postgres`
- **Image**: `postgres:16-alpine`
- **Port**: 5432 (development only)
- **Volume**: `rhosyngsd_postgres_data`
- **Health check**: `pg_isready` command
- **Init script**: Automatically runs `reference/schema.sql` on first start

### ValKey (Redis OSS fork)

- **Container**: `rhosyngsd_valkey`
- **Image**: `valkey/valkey:8-alpine`
- **Port**: 6379 (development only)
- **Volume**: `rhosyngsd_valkey_data`
- **Memory limit**: 256MB with LRU eviction policy
- **Persistence**: RDB snapshots + AOF log
- **Health check**: `valkey-cli ping`

## Docker Commands

### Build and Start

```bash
# Development (with hot reload)
docker-compose up --build

# Production
docker-compose -f docker-compose.yml up -d --build

# Rebuild specific service
docker-compose build web
```

### Stop and Remove

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (WARNING: deletes data)
docker-compose down -v
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f web
docker-compose logs -f postgres
docker-compose logs -f valkey
```

### Execute Commands in Containers

```bash
# Access web container shell
docker-compose exec web sh

# Access PostgreSQL CLI
docker-compose exec postgres psql -U rhosyn -d rhosyngsd

# Access ValKey CLI
docker-compose exec valkey valkey-cli
```

### Database Operations

```bash
# Run SQL file
docker-compose exec -T postgres psql -U rhosyn -d rhosyngsd < backup.sql

# Create database backup
docker-compose exec postgres pg_dump -U rhosyn rhosyngsd > backup.sql

# Restore from backup
docker-compose exec -T postgres psql -U rhosyn -d rhosyngsd < backup.sql
```

## Volumes

### Named Volumes

- `rhosyngsd_postgres_data` - PostgreSQL database files
- `rhosyngsd_valkey_data` - ValKey persistence files

### Volume Management

```bash
# List volumes
docker volume ls | grep rhosyngsd

# Inspect volume
docker volume inspect rhosyngsd_postgres_data

# Remove volumes (WARNING: deletes data)
docker volume rm rhosyngsd_postgres_data rhosyngsd_valkey_data
```

## Environment Variables

See `.env.example` for all available variables. Key variables:

### Required

- `POSTGRES_PASSWORD` - Database password (secure!)
- `PAYLOAD_SECRET` - PayloadCMS secret key (32+ chars)
- `DATABASE_URL` - PostgreSQL connection string
- `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD` - Email configuration

### Optional

- `WEB_PORT` - Development web server port (default: 3000)
- `POSTGRES_PORT` - Development database port (default: 5432)
- `VALKEY_PORT` - Development cache port (default: 6379)
- `NEXT_PUBLIC_SITE_URL` - Public site URL
- `RATE_LIMIT_WINDOW` - Rate limiting window (ms)
- `RATE_LIMIT_MAX_REQUESTS` - Max requests per window

## Health Checks

All services include health checks:

### Check Service Health

```bash
# All services
docker-compose ps

# Specific service health
docker inspect rhosyngsd_web --format='{{.State.Health.Status}}'
```

### Health Check Endpoints

- **Web**: `curl http://localhost:3000/api/health`
- **Postgres**: `docker-compose exec postgres pg_isready`
- **ValKey**: `docker-compose exec valkey valkey-cli ping`

## Troubleshooting

### Container won't start

```bash
# Check logs
docker-compose logs web

# Check if ports are in use
sudo netstat -tulpn | grep -E '3000|5432|6379'

# Remove and recreate
docker-compose down
docker-compose up --force-recreate
```

### Database connection errors

```bash
# Verify postgres is healthy
docker-compose ps postgres

# Check postgres logs
docker-compose logs postgres

# Test connection
docker-compose exec postgres psql -U rhosyn -d rhosyngsd -c "SELECT version();"
```

### Hot reload not working (development)

```bash
# Ensure override file is being used
docker-compose config

# Verify volumes are mounted
docker inspect rhosyngsd_web --format='{{json .Mounts}}' | jq

# Restart with clean state
docker-compose down
docker-compose up --build
```

### Out of disk space

```bash
# Remove unused images
docker image prune -a

# Remove unused volumes
docker volume prune

# Check disk usage
docker system df
```

## Production Deployment

### Security Checklist

- [ ] Strong `POSTGRES_PASSWORD` (20+ characters)
- [ ] Unique `PAYLOAD_SECRET` (32+ characters)
- [ ] SMTP credentials secured
- [ ] `.env` file not committed to git
- [ ] Ports not exposed (use reverse proxy)
- [ ] Regular backups configured
- [ ] SSL/TLS certificates configured on reverse proxy
- [ ] Container resource limits set

### Reverse Proxy Setup (nginx example)

```nginx
upstream rhosyngsd_web {
    server localhost:3000;
}

server {
    listen 443 ssl http2;
    server_name rhosyngsd.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://rhosyngsd_web;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Backup Strategy

```bash
# Daily backup script
#!/bin/bash
BACKUP_DIR="/backups/rhosyngsd"
DATE=$(date +%Y%m%d_%H%M%S)

# Database backup
docker-compose exec -T postgres pg_dump -U rhosyn rhosyngsd | gzip > "$BACKUP_DIR/db_$DATE.sql.gz"

# Media files backup
docker cp rhosyngsd_web:/app/uploads "$BACKUP_DIR/uploads_$DATE"

# Keep last 30 days
find "$BACKUP_DIR" -name "*.sql.gz" -mtime +30 -delete
```

## Maintenance Mode

The application includes a branded static maintenance page that can be served by nginx when the application container is down or during scheduled maintenance.

### Maintenance Page Location

- **File**: `public/maintenance.html`
- **Nginx path**: `/usr/share/nginx/html/maintenance.html`

### Enabling Maintenance Mode

There are two methods to enable maintenance mode:

#### Method 1: Using the Complete Config (Recommended)

1. Copy the maintenance page to nginx html directory:

   ```bash
   # Copy maintenance page to nginx container or server
   docker cp public/maintenance.html nginx:/usr/share/nginx/html/
   # OR if using host nginx
   sudo cp public/maintenance.html /usr/share/nginx/html/
   ```

2. Edit your nginx configuration (`nginx/rhosyngsd.conf`):

   ```nginx
   # Find this line and uncomment it:
   set $maintenance_mode 1;
   ```

3. Reload nginx:
   ```bash
   nginx -s reload
   # OR if using Docker
   docker exec nginx nginx -s reload
   ```

#### Method 2: Using Maintenance Config Snippet

Include the maintenance configuration snippet in your nginx config:

```nginx
server {
    # ... your existing config ...

    # Include maintenance mode configuration
    include /etc/nginx/conf.d/maintenance.conf;

    # ... rest of your config ...
}
```

### Disabling Maintenance Mode

1. Edit nginx configuration and comment out:

   ```nginx
   # set $maintenance_mode 1;
   ```

2. Reload nginx:
   ```bash
   nginx -s reload
   ```

### Testing Maintenance Mode

```bash
# Test that maintenance page is served
curl -I https://rhosyngsd.com

# Should return:
# HTTP/1.1 503 Service Temporarily Unavailable
# Retry-After: 3600

# View the maintenance page
curl https://rhosyngsd.com
```

### Maintenance Page Features

- Branded with Rhosyn colors and styling
- Mobile-responsive design
- Contact information for urgent inquiries
- Proper HTTP 503 status code (tells search engines it's temporary)
- Retry-After header (suggests when to check back)
- No caching headers (ensures visitors see updates)

### Customizing Contact Information

Edit `public/maintenance.html` to update:

- Email address (replace `info@rhosyngsd.com`)
- Phone number (replace `+61 XXX XXX XXX`)

### Configuration Files

- `nginx/maintenance.conf` - Maintenance mode configuration snippet
- `nginx/rhosyngsd.conf` - Complete nginx server block with maintenance mode toggle
- `public/maintenance.html` - Static maintenance page with brand styling

## Architecture

```
┌─────────────────────────────────────────────┐
│  Reverse Proxy (nginx/traefik)             │
│  Port 80/443                                 │
└─────────────┬───────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────┐
│  rhosyngsd_web (Next.js 16)                 │
│  - Node.js 22                                │
│  - pnpm package manager                      │
│  - Multi-stage build                         │
│  - Non-root user (nextjs:nodejs)            │
└─────┬───────────────┬───────────────────────┘
      │               │
      ▼               ▼
┌─────────────┐  ┌──────────────┐
│  postgres   │  │   valkey     │
│  (16-alpine)│  │  (8-alpine)  │
│  Port 5432  │  │  Port 6379   │
└─────────────┘  └──────────────┘
      │                  │
      ▼                  ▼
┌─────────────┐  ┌──────────────┐
│postgres_data│  │ valkey_data  │
│  (volume)   │  │  (volume)    │
└─────────────┘  └──────────────┘
```

## Development Tips

### Watch logs for all services

```bash
docker-compose logs -f
```

### Install new npm packages

```bash
# Add dependency
docker-compose exec web pnpm add <package>

# Rebuild image
docker-compose build web
docker-compose up -d web
```

### Run database migrations

```bash
# Execute SQL file
docker-compose exec -T postgres psql -U rhosyn -d rhosyngsd < migration.sql
```

### Clear Next.js cache

```bash
docker-compose exec web rm -rf .next
docker-compose restart web
```

## Additional Resources

- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Next.js Docker Deployment](https://nextjs.org/docs/deployment#docker-image)
- [PostgreSQL Docker Hub](https://hub.docker.com/_/postgres)
- [ValKey Documentation](https://valkey.io/)
