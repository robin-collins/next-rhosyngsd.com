# Rhosyn German Shepherds

Website for Rhosyn Kennels (est. 1973, Willunga SA) — a migration from legacy PHP/MariaDB to
Next.js + PostgreSQL + PayloadCMS. Features a 53,000+ record pedigree database with 5-generation
charts, linebreeding analysis, and a full CMS for content management.

**Production URL:** RhosynGSD.com
**Repository:** `git@gitlab.homelab.teamcollins.net:robin-collins/rhosyngsd.com.git`
**Working branch:** `phantom`

---

## Tech Stack

| Layer      | Technology                                              |
| ---------- | ------------------------------------------------------- |
| Framework  | Next.js 15 (App Router, React 19, TypeScript strict)    |
| CMS        | PayloadCMS 3.x (Lexical editor, postgres adapter)       |
| Database   | PostgreSQL 16 (53k+ dog records, recursive CTEs)        |
| Cache      | ValKey 8 (Redis fork, via ioredis)                      |
| Styling    | Tailwind CSS v4 + PostCSS                               |
| Validation | Zod                                                     |
| State      | Zustand                                                 |
| Package Mgr| pnpm 10                                                 |
| Runtime    | Node.js 22 (Docker), Node.js 20+ (local)                |

---

## Project Structure

```
rhosyngsd.com/
├── app/
│   ├── (payload)/          # PayloadCMS admin panel at /admin
│   ├── (site)/             # Public-facing site pages
│   ├── api/                # API routes
│   │   ├── dogs/           # Dog search, profile, photos
│   │   ├── featured-dogs/  # Homepage featured listings
│   │   ├── contact/        # Contact form + email verification
│   │   └── [...slug]/      # PayloadCMS API passthrough
│   ├── dogs/[slug]/        # Dog profile pages (SSR/ISR)
│   └── pedigree/[slug]/    # 5-gen pedigree viewer pages
├── collections/            # PayloadCMS collection definitions
├── components/
│   ├── dogs/               # Dog cards, search, pedigree chart
│   ├── layout/             # Header, footer, nav
│   └── ui/                 # Shared UI primitives
├── globals/                # PayloadCMS globals (SiteSettings)
├── hooks/                  # PayloadCMS hooks
├── lib/
│   ├── db.ts               # PostgreSQL pool (uses POSTGRES_* env vars)
│   ├── cache.ts            # ValKey client (uses VALKEY_HOST/PORT env vars)
│   ├── email/              # Nodemailer helpers
│   ├── pdf/                # PDF generation
│   ├── rate-limit/         # Rate limiting store
│   └── schemas/            # Zod validation schemas
├── migrations/             # PayloadCMS DB migrations
├── reference/
│   ├── schema.sql          # PostgreSQL schema (run via pnpm db:init)
│   ├── pedigree-with-lb.sql# Linebreeding CTE reference
│   └── rhosyngs_dogdb.sql  # Legacy MariaDB schema
├── scripts/                # Migration, seeding, utility scripts
├── docker-compose.yml      # Production stack
├── docker-compose.override.yml  # Dev overrides (hot reload, port exposure)
├── Dockerfile              # Multi-stage: base → dependencies → development → builder → production
└── payload.config.ts       # PayloadCMS configuration
```

---

## Environment Variables

> **Important:** `lib/db.ts` and `lib/cache.ts` use individual `POSTGRES_*` and `VALKEY_*`
> variables — **not** `DATABASE_URL` or `VALKEY_URL`. Both `DATABASE_URL` and `VALKEY_URL`
> are only consumed by PayloadCMS's postgres adapter and are irrelevant to the app's own DB pool.

### Database

```env
POSTGRES_HOST=postgres          # Container name or hostname
POSTGRES_PORT=5432
POSTGRES_DB=rhosyngsd
POSTGRES_USER=rhosyn
POSTGRES_PASSWORD=<password>
DATABASE_URL=postgresql://rhosyn:<password>@postgres:5432/rhosyngsd  # PayloadCMS only
```

### Cache (ValKey/Redis)

```env
VALKEY_HOST=valkey              # Container name or hostname — NOT a URL
VALKEY_PORT=6379
# VALKEY_PASSWORD=              # Optional, not set in dev
```

### PayloadCMS

```env
PAYLOAD_SECRET=<min-32-char-random-string>
PAYLOAD_PUBLIC_SERVER_URL=https://rhosyngsd.com   # Or http://localhost:PORT in dev
PAYLOAD_ADMIN_EMAIL=admin@rhosyngsd.com
PAYLOAD_ADMIN_PASSWORD=<password>
```

### Application

```env
NODE_ENV=development|production
NEXT_PUBLIC_SITE_URL=https://rhosyngsd.com
WEB_PORT=3000
NEXT_PUBLIC_UMAMI_ENABLED=false    # Set true + configure for analytics
NEXT_PUBLIC_WATERMARK_OPACITY=0.3
```

### Email (SMTP)

```env
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=<username>
SMTP_PASS=<password>
SMTP_FROM=noreply@rhosyngsd.com
```

See `.env.example` for the full list including migration, backup, and analytics vars.

---

## Development Setup

### Running via Docker (Phantom/CI — recommended)

This is how `phantom_teamcollins` runs the stack. Uses Docker directly since
`docker-compose` and `pnpm` are not available in the Phantom container environment.

**One-time setup:**

```bash
# Create required external volumes
docker volume create rhosyngsd_postgres_data
docker volume create rhosyngsd_photo_data
docker volume create rhosyngsd_valkey_data

# Create network
docker network create rhosyngsd_network

# Build dev image (from repo root — sends build context from local filesystem)
DOCKER_BUILDKIT=0 docker build \
  --target development \
  -t rhosyngsd-dev \
  /app/repos/rhosyngsd.com
```

**Start the stack:**

```bash
# PostgreSQL
docker run -d --name rhosyngsd_postgres --network rhosyngsd_network \
  -v rhosyngsd_postgres_data:/var/lib/postgresql/data \
  -e POSTGRES_DB=rhosyngsd -e POSTGRES_USER=rhosyn -e POSTGRES_PASSWORD=<password> \
  postgres:16-alpine

# ValKey
docker run -d --name rhosyngsd_valkey --network rhosyngsd_network \
  -v rhosyngsd_valkey_data:/data \
  valkey/valkey:8-alpine valkey-server --maxmemory 256mb --maxmemory-policy allkeys-lru

# Web (wait for postgres to be healthy first)
docker run -d --name rhosyngsd_web --network rhosyngsd_network -p 3200:3000 \
  -v rhosyngsd_photo_data:/app/uploads \
  -e NODE_ENV=development \
  -e POSTGRES_HOST=rhosyngsd_postgres \
  -e POSTGRES_PORT=5432 \
  -e POSTGRES_DB=rhosyngsd \
  -e POSTGRES_USER=rhosyn \
  -e POSTGRES_PASSWORD=<password> \
  -e DATABASE_URL=postgresql://rhosyn:<password>@rhosyngsd_postgres:5432/rhosyngsd \
  -e VALKEY_HOST=rhosyngsd_valkey \
  -e VALKEY_PORT=6379 \
  -e PAYLOAD_SECRET=<min-32-char-string> \
  -e PAYLOAD_PUBLIC_SERVER_URL=http://localhost:3200 \
  -e NEXT_PUBLIC_SITE_URL=http://localhost:3200 \
  -e NEXT_PUBLIC_UMAMI_ENABLED=false \
  -e SMTP_HOST=localhost -e SMTP_PORT=587 -e SMTP_FROM=noreply@rhosyngsd.com \
  rhosyngsd-dev
```

**Access:**
- Site: `http://172.19.0.4:3000` (direct container IP — host port 3200 not reachable from within Phantom container)
- PayloadCMS admin: `http://172.19.0.4:3000/admin`

**Useful commands:**

```bash
docker logs rhosyngsd_web -f          # Follow app logs
docker logs rhosyngsd_postgres        # Check DB logs
docker exec rhosyngsd_postgres psql -U rhosyn -d rhosyngsd  # Postgres shell
docker rm -f rhosyngsd_web            # Remove web container (to restart)
```

### Running Locally (native Node)

```bash
pnpm install
cp .env.example .env.local
# Edit .env.local — ensure POSTGRES_HOST, VALKEY_HOST point to running services

pnpm db:init    # Run schema.sql against the database (creates tables + extensions)
pnpm dev        # Start Next.js dev server at http://localhost:3000
```

### Docker Compose (standard dev)

```bash
cp .env.example .env
# Edit .env with credentials

docker-compose up        # Starts postgres + valkey + web with hot reload
docker-compose down -v   # Stop and remove volumes
```

---

## Database Setup

The schema is in `reference/schema.sql`. Run it with `pnpm db:init` or manually:

```bash
# Via pnpm (reads POSTGRES_* env vars)
pnpm db:init

# Or directly
psql -h <host> -U rhosyn -d rhosyngsd -f reference/schema.sql
```

### Required PostgreSQL Extensions

The schema installs these automatically, but verify they're present:

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;   -- fuzzy dog name search (REQUIRED)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp"; -- UUID generation
```

> **If dog search returns 500 errors** with `operator does not exist: character varying % unknown`,
> `pg_trgm` is not installed. Run the above SQL or re-run `pnpm db:init`.

### Database Architecture

- **`public` schema** — Dog-specific data (dogs table, pedigree views, search functions)
- **`payload` schema** — PayloadCMS-managed tables (users, media, CMS content collections)
- **Name-based parent links** — `sire`/`dam` are VARCHAR (not FK), matching the legacy system
- **Linebreeding** — Computed via recursive CTE (see `reference/pedigree-with-lb.sql`)
- **Name normalization** — PostgreSQL function handles German prefixes: von/v/vom/vd variants

### Restoring the Database Snapshot (Docker)

A full database snapshot (schema + all data) is stored at `scripts/db-snapshot/`. This is
the canonical way to populate a fresh Docker PostgreSQL container with the complete dataset.

**Snapshot contents (as of 2026-03-31):**

| Schema | Key tables | Records |
| ------ | ---------- | ------- |
| `public` | dogs, slideshows, email_verifications, newsletter_subscribers | 52,448 dogs |
| `payload` | articles, dog_photos, users, encyclopedia, FAQ, news, etc. | 29 tables |
| Extensions | `pg_trgm` (fuzzy search), `plpgsql` | |

**To restore into a running Docker PostgreSQL container:**

```bash
# 1. Start the PostgreSQL container per the "Running via Docker" section above
# 2. Run the restore script:
./scripts/db-snapshot/restore-to-docker.sh

# Or with custom options:
./scripts/db-snapshot/restore-to-docker.sh \
  --container rhosyngsd_postgres \
  --dump scripts/db-snapshot/rhosyngsd-full-2026-03-31.sql.gz
```

The script will:
- Detect the latest `.sql.gz` dump in `scripts/db-snapshot/`
- Ensure required extensions (`pg_trgm`) and schemas (`payload`) exist
- Restore all tables, views, indexes, functions, and data
- Print a verification summary with row counts

**To create a new snapshot** (from a running local PostgreSQL):

```bash
./scripts/db-snapshot/create-snapshot.sh
# Reads POSTGRES_* vars from .env.local
# Outputs: scripts/db-snapshot/rhosyngsd-full-YYYY-MM-DD.sql.gz
```

**Files in `scripts/db-snapshot/`:**

| File | Purpose |
| ---- | ------- |
| `rhosyngsd-full-YYYY-MM-DD.sql.gz` | Complete dump (schema + data), ~4 MB compressed |
| `rhosyngsd-schema-only.sql` | Schema reference (no data) |
| `restore-to-docker.sh` | Automated restore into Docker container |
| `create-snapshot.sh` | Create a fresh snapshot from localhost |

---

## PayloadCMS Collections

| Collection         | Purpose                                           |
| ------------------ | ------------------------------------------------- |
| `dogs`             | Dog entries (linked to PostgreSQL records by name)|
| `dog-photos`       | Photo media for dogs (stored in `/uploads/dogs/`) |
| `media`            | General site media                                |
| `articles`         | Breed articles and about pages                    |
| `news`             | News archive                                      |
| `faq-categories`   | FAQ category groupings                            |
| `faq-entries`      | FAQ Q&A entries                                   |
| `encyclopedia`     | Breed glossary                                    |
| `for-sale`         | Puppy/dog listings                                |
| `legal-pages`      | Terms, privacy, cookies                           |
| `heritage-timeline`| Kennel history entries                            |
| `achievement-stats`| Homepage stat cards                               |
| `testimonials`     | Client testimonials                               |
| `users`            | Admin users                                       |

**Globals:** `SiteSettings` (contact info, social links, navigation config)

**Admin panel:** `/admin` — first-run creates the initial admin user.

---

## Hybrid Dog Architecture

Dog data is split across two systems intentionally:

- **PostgreSQL `dogs` table** — All 53k records. Used for fast pedigree queries, fuzzy search,
  linebreeding calculation. Direct queries via `lib/db.ts`.
- **PayloadCMS `dog-photos` collection** — Photos only. Managed via admin UI with watermarking.
  Photos stored at `/uploads/dogs/<filename>`. Linked to PostgreSQL records by dog name.

Custom admin routes at `/admin/dogs` bridge both systems. The `DogTypeaheadField` component
in PayloadCMS connects photo uploads to PostgreSQL records.

See `docs/DOGS_PAYLOAD_INTEGRATION.md` for full rationale.

---

## Key API Routes

| Route                          | Description                                  |
| ------------------------------ | -------------------------------------------- |
| `GET /api/dogs/search?q=`      | Typeahead search (pg_trgm fuzzy match)       |
| `GET /api/dogs/[id]`           | Dog profile from PostgreSQL                  |
| `PUT /api/dogs/[id]`           | Update dog record                            |
| `GET /api/dogs/[id]/photos`    | PayloadCMS photos for a dog                  |
| `GET /api/featured-dogs`       | Homepage featured listings                   |
| `GET /api/dog-photos/file/[f]` | Serve dog photo from uploads volume          |
| `POST /api/contact`            | Contact form submission                      |
| `POST /api/contact/resend`     | Resend email verification code               |
| `GET /api/health`              | Health check (used by Docker healthcheck)    |

---

## Scripts

| Command                 | Description                                      |
| ----------------------- | ------------------------------------------------ |
| `pnpm dev`              | Start development server (hot reload)            |
| `pnpm build`            | Production build                                 |
| `pnpm start`            | Start production server                          |
| `pnpm lint`             | ESLint                                           |
| `pnpm lint:fix`         | ESLint with auto-fix                             |
| `pnpm fmt`              | Prettier format                                  |
| `pnpm type-check`       | TypeScript type check (no emit)                  |
| `pnpm db:init`          | Run `reference/schema.sql` against the database  |
| `pnpm db:seed`          | Seed initial data                                |
| `pnpm migrate`          | Run legacy MariaDB → PostgreSQL migration        |
| `pnpm migrate:dry-run`  | Test migration without writing                   |
| `pnpm seed:landing`     | Seed PayloadCMS landing page content             |
| `pnpm analyze`          | Bundle size analysis                             |

---

## Issue Tracking (Beads)

This project uses **bd (beads)** v0.63.3 for task tracking. Issues live in `.beads/`.

```bash
bd ready                          # List available work
bd create "Title" --type task     # Create a new issue
bd show <id>                      # View issue details
bd update <id> --claim            # Claim and start work
bd close <id>                     # Mark complete
bd dolt push                      # Push beads state
```

> **Phantom-specific:** `bd` requires `libicu74` which is not available natively in the Phantom
> container (Debian trixie has libicu76, bookworm has libicu72). Run `bd` via Docker:
>
> ```bash
> docker run --rm -i -v phantom_phantom_repos:/repos -w /repos/rhosyngsd.com \
>   ubuntu:24.04 sh -c "
>     apt-get update -qq > /dev/null && apt-get install -y -qq libicu74 > /dev/null
>     cp /repos/.sshkeys/bd /usr/local/bin/bd && chmod +x /usr/local/bin/bd
>     bd ready
>   "
> ```
>
> The `bd` binary is stored at `/app/repos/.sshkeys/bd` on the repos volume.

---

## Known Issues (Dev Environment)

| Issue | Cause | Fix |
| ----- | ----- | --- |
| Dog search API returns 500 | `pg_trgm` not installed | `CREATE EXTENSION IF NOT EXISTS pg_trgm;` in psql |
| Dog photos return 500 | No data in `rhosyngsd_photo_data` volume | Run migration or upload photos via admin |
| SMTP ECONNREFUSED 127.0.0.1:587 | No mail server in dev | Expected — emails won't send, all other features work |
| Cross-origin warning in Next.js | Dev server origin mismatch | Add `allowedDevOrigins` to `next.config.ts` if needed |
| Production build fails at `/api/contact/resend` | PayloadCMS init needs DB at build time | Use dev Docker image (`--target development`) for local work |

---

## Git Workflow

The active development branch is `phantom`. All work should happen here.

```bash
git checkout phantom
git pull --rebase
# ... make changes ...
pnpm lint && pnpm type-check
git add <files>
git commit -m "type: description"
git push
```

SSH key for GitLab: `robin_id_ed25519` (ed25519, stored in `~/.ssh/` and `/app/repos/.sshkeys/`).
Host config: `gitlab.homelab.teamcollins.net` → user `git`.

---

## Documentation

| File | Contents |
| ---- | -------- |
| `CLAUDE.md` | Agent instructions, architecture summary, session close protocol |
| `AGENTS.md` | Beads workflow instructions for AI agents |
| `docs/SPEC.md` | Full feature specification |
| `docs/STYLE_GUIDE.md` | Design system and brand guidelines |
| `docs/DOCKER.md` | Detailed Docker deployment instructions |
| `docs/DOGS_PAYLOAD_INTEGRATION.md` | Hybrid PostgreSQL/PayloadCMS architecture decision |
| `docs/PERFORMANCE.md` | Performance optimization notes |
| `reference/schema.sql` | PostgreSQL schema (canonical source of truth) |

---

*Rhosyn German Shepherds — Breeding excellence since 1973*
