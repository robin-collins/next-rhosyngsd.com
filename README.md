# Rhosyn German Shepherds

A professional German Shepherd breeding kennel website showcasing Rhosyn Kennels, founded in 1973. Features a comprehensive pedigree database with 53,000+ animals, interactive 5-generation pedigree charts with linebreeding analysis, and a full-featured content management system.

## Features

- **Dog Database** - 53,000+ animal records with detailed profiles, health scores, and breeding advice
- **5-Generation Pedigree Viewer** - Interactive charts with ancestor photos and linebreeding analysis (COI calculation)
- **PDF Export** - Downloadable pedigree certificates with professional formatting
- **Global Search** - Normalized name matching with progeny/sibling filters
- **Featured Listings** - Stud dogs, breeding females, and excellent-graded animals
- **Content Management** - Articles, news archives, FAQ, and encyclopedia via PayloadCMS
- **Contact System** - Email verification flow with rate limiting
- **Newsletter** - Local subscriber management with SMTP delivery

## Tech Stack

| Category   | Technology                         |
| ---------- | ---------------------------------- |
| Framework  | Next.js 16 (App Router, React 19)  |
| Language   | TypeScript (strict mode)           |
| Styling    | Tailwind CSS v4                    |
| Database   | PostgreSQL with recursive CTEs     |
| CMS        | PayloadCMS 3.x with Lexical editor |
| Caching    | ValKey (Redis fork)                |
| Validation | Zod                                |
| State      | Zustand                            |
| Deployment | Docker Compose                     |

## Prerequisites

- Node.js 20+
- pnpm 10+
- PostgreSQL 15+
- Docker & Docker Compose (for deployment)

## Quick Start

```bash
# Clone the repository
git clone https://gitlab.homelab.teamcollins.net/robin-collins/rhosyngsd.com.git
cd rhosyngsd.com

# Install dependencies
pnpm install

# Copy environment template
cp .env.example .env.local
# Edit .env.local with your database credentials

# Initialize database
pnpm db:init

# Start development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to view the site.

## Scripts

| Command                | Description                           |
| ---------------------- | ------------------------------------- |
| `pnpm dev`             | Start development server              |
| `pnpm build`           | Production build                      |
| `pnpm start`           | Start production server               |
| `pnpm lint`            | Run ESLint                            |
| `pnpm type-check`      | TypeScript type checking              |
| `pnpm db:init`         | Initialize database schema            |
| `pnpm migrate`         | Run data migration from legacy system |
| `pnpm migrate:dry-run` | Test migration without writing data   |
| `pnpm analyze`         | Bundle size analysis                  |

## Project Structure

```
rhosyngsd.com/
├── app/                    # Next.js App Router pages
│   ├── (content)/          # Content pages (articles, news, FAQ)
│   ├── api/                # API routes
│   ├── dogs/[slug]/        # Dog profile pages
│   ├── pedigree/[slug]/    # Pedigree viewer pages
│   └── ...
├── components/             # React components
│   ├── dogs/               # Dog-related components
│   ├── layout/             # Header, Footer, Navigation
│   ├── pedigree/           # Pedigree viewer components
│   └── ui/                 # Shared UI components
├── lib/                    # Utilities and shared code
│   ├── db.ts               # Database connection
│   ├── cache.ts            # ValKey caching
│   ├── schemas/            # Zod validation schemas
│   └── pdf/                # PDF generation
├── docs/                   # Documentation
├── reference/              # Database schemas and legacy references
├── scripts/                # Migration and utility scripts
└── public/                 # Static assets
```

## Environment Variables

See [`.env.example`](.env.example) for required environment variables:

- `DATABASE_URL` - PostgreSQL connection string
- `PAYLOAD_SECRET` - PayloadCMS encryption key
- `REDIS_URL` - ValKey/Redis connection string
- `SMTP_*` - Email configuration
- `NEXT_PUBLIC_SITE_URL` - Production URL

## Documentation

- [`SPEC.md`](SPEC.md) - Complete feature specification
- [`STYLE_GUIDE.md`](STYLE_GUIDE.md) - Design system and brand guidelines
- [`docs/`](docs/) - Implementation documentation

## Deployment

### Docker Compose

```bash
# Production deployment
docker-compose up -d

# With analytics (Umami)
docker-compose --profile analytics up -d

# With backups
docker-compose -f docker-compose.yml -f scripts/backup/docker-compose.backup.yml --profile backup up -d
```

See [`docs/DOCKER.md`](docs/DOCKER.md) for detailed deployment instructions.

## Database

The database uses PostgreSQL with:

- **Recursive CTEs** for 5-generation pedigree traversal
- **pg_trgm extension** for fuzzy name search
- **Custom functions** for German name normalization (von/vom/vd variants)
- **Materialized views** for linebreeding analysis

Schema reference: [`reference/schema.sql`](reference/schema.sql)

## License

Private repository. All rights reserved.

---

**Rhosyn German Shepherds** - Breeding excellence since 1973
