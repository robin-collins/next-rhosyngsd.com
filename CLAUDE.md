# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Rhosyn German Shepherds kennel website — a migration from legacy PHP/MariaDB to Next.js 16 + PostgreSQL + PayloadCMS. The database contains ~53,000 animal records with 5-generation pedigree data.

## Commands

```bash
pnpm dev        # Start development server at localhost:3000
pnpm build       # Production build
pnpm lint        # Run ESLint
pnpm type-check  # Run TypeScript type checking
pnpm start       # Start production server
```

## Architecture

**Tech Stack:**

- Next.js 16 (App Router, React 19, TypeScript strict mode)
- Tailwind CSS v4 with PostCSS
- PostgreSQL (schema at `reference/schema.sql`)
- PayloadCMS for content management
- ValKey (Redis fork) for caching
- Docker Compose deployment

**Key Directories:**

- `app/` — Next.js App Router pages and layouts
- `reference/` — Database schemas, migration scripts, legacy system documentation
- `.beads/` — Issue tracker configuration

**Database Design:**

- `dogs` table: 53k records with name-based parent links (sire/dam as VARCHAR, not FK)
- Featured flags: `is_stud_dog`, `is_female`, `is_upcoming` booleans
- PayloadCMS collections: users, media, articles, news, FAQ, encyclopedia, legal pages
- Name normalization function handles German variants (von/v/vom/vd)

**Dog Management Architecture:**

- **Dog records**: `payload.dogs` table — all 53k records live here, managed via PayloadCMS admin
- **Dog photos**: PayloadCMS `dog-photos` collection (admin UX and media management)
- **Custom admin**: `/admin/dogs` routes for PostgreSQL + PayloadCMS integration
- **Integration**: DogTypeaheadField component connects PayloadCMS photo uploads to dog records
- **search_path**: `lib/db.ts` sets `search_path=payload,public` so all unqualified `dogs` references resolve to `payload.dogs`
- **Note**: `public.dogs` was dropped — it was a legacy leftover. `payload.dogs` is the single source of truth.

**Key API Endpoints:**

- `GET /api/dogs/search?q=<query>` — Typeahead search with pg_trgm fuzzy matching
- `GET /api/dogs/[id]` — Get dog details from PostgreSQL
- `PUT /api/dogs/[id]` — Update dog record
- `GET /api/dogs/[id]/photos` — Get PayloadCMS photos for a dog

**Rendering Strategy:**

- SSG for stable pages (legal, FAQ)
- SSR/ISR for dogs and dynamic content

## Key Files

- `docs/SPEC.md` — Complete feature specification with requirements and decisions
- `reference/schema.sql` — PostgreSQL schema with indexes, views, and functions
- `reference/pedigree-with-lb.sql` — Recursive CTE for pedigree with linebreeding analysis
- `reference/rhosyngs_dogdb.sql` — Legacy MariaDB schema for migration reference

## Task & Issue Tracking (Beads)

**Always use `bd` (beads) for task tracking** — do NOT use TodoWrite/TaskCreate. Beads persists across sessions and integrates with git.

```bash
bd ready              # Find available work
bd show <id>          # View issue details
bd create --title="..." --type=task  # Create a task
bd update <id> --status in_progress  # Claim work
bd close <id>         # Complete work
bd sync               # Sync with git
```

For multi-step work, create beads issues to track subtasks instead of using the built-in todo list.

## Session Completion

Before ending any session where code was changed, you MUST complete every step:

1. `pnpm lint` — fix any errors before proceeding
2. `pnpm type-check` — fix any type errors before proceeding
3. `pnpm build` — fix any build errors before proceeding
4. `git add` + `git commit` — commit all code changes
5. `git push` — push to remote
6. Update issue status (`bd close` for finished work)
7. Verify `git status` shows "up to date with origin"

Do NOT skip steps or wait to be told. Work is NOT complete until `git push` succeeds.

## Editing Rules

- **Use Edit tool with small, targeted changes** — never rewrite entire files with Write tool
- Break large file modifications into multiple small Edit calls
- This avoids hitting API output token limits on large files
