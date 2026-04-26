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

**Hybrid Dog Management Architecture:**

- **Dog records**: PostgreSQL `dogs` table (performance for 53k records and complex pedigree queries)
- **Dog photos**: PayloadCMS `dog-photos` collection (admin UX and media management)
- **Custom admin**: `/admin/dogs` routes bridge PostgreSQL and PayloadCMS
- **Integration**: DogTypeaheadField component connects PayloadCMS photo uploads to PostgreSQL dogs
- **Full details**: See `docs/DOGS_PAYLOAD_INTEGRATION.md` for architecture decision rationale

**Key API Endpoints:**

- `GET /api/dogs/search?q=<query>` — Typeahead search with pg_trgm fuzzy matching
- `GET /api/dogs/[id]` — Get dog details from PostgreSQL
- `PUT /api/dogs/[id]` — Update dog record
- `GET /api/dogs/[id]/photos` — Get PayloadCMS photos for a dog

**Rendering Strategy:**

- SSG for stable pages (legal, FAQ)
- SSR/ISR for dogs and dynamic content

## Design System (CRITICAL — read before any UI work)

**Canonical reference:** `Rhosyn_Design_System.html` (project root). Open it in a browser and read it end-to-end before writing or modifying any component, page, layout, or stylesheet. It is the visual contract for the site.

**What's in it:**

- **Color tokens** (Welsh Rose, Black & Tan, Championship Gold, neutrals) — exported in two formats: CSS variables for `app/globals.css` and a Tailwind theme extension for `tailwind.config.ts`
- **Typography** — Cormorant Garamond (display) + Montserrat (body) with full specimens, sizes, line-heights, and pairing rules
- **Spacing scale** (`--space-xs` through `--space-3xl`), radii, shadows
- **Component library** — logo lockup, four button variants, full 22-icon SVG symbol set
- **Motion catalog** — three named easings, every transition/animation in the system, reduced-motion behaviour
- **Section anatomy** — every one of the 10 landing-page sections (Hero → Footer): composition, layer order, type stack, and CMS surface notes
- **Accessibility** — WCAG AA contrast matrix (with documented failures to avoid), focus patterns, ARIA requirements, form patterns
- **Imagery rules** — aspect ratios, alt-text patterns, loading priorities, Payload Media collection mapping

**Source mockup** (visual ground truth): `reference/landing_page.html` — the static HTML the design system was extracted from. When in doubt about a layout detail not covered in the design system, read the mockup.

### Design fidelity rules

1. **Tokens are the single source of truth.** Never hard-code hex values, rem spacings, font-families, or shadows in components. Always reference CSS vars or Tailwind theme tokens defined per the design system.
2. **Both token formats stay in sync.** If you add or change a token in `app/globals.css`, mirror it into `tailwind.config.ts` in the same commit. Pick one direction (CSS-vars own values, Tailwind references via `rgb(var(--…) / <alpha-value>)`) — don't have both define raw hex independently.
3. **Use the icon symbol set.** Inline the SVG `<defs>` block (from the design system, "Iconography" section) once in the root layout. Reference per-icon as `<svg aria-hidden="true"><use href="#icon-rose-paw"/></svg>`. Don't import per-icon SVG files.
4. **Respect color-on-surface rules.** `--rhosyn-red` fails AA on `--gsd-charcoal` — use `--rhosyn-light` for red text/icons on dark surfaces. Gold is recognition-only (badges, medals); never an interactive primary.
5. **Section CMS surfaces.** Each section in the design system lists its CMS-surface fields. Map these to existing PayloadCMS collections (`heritage-timeline`, `achievement-stats`, `testimonials`, `dogs`, `dog-photos`, `media`, `SiteSettings`) — do not invent new collections without checking the existing schema.
6. **Reduced motion.** Every entry animation must default to its final state under `prefers-reduced-motion: reduce`. Never gate visibility on a triggered animation.
7. **Stale doc warning.** `DESIGN.md` is now a pointer to `Rhosyn_Design_System.html`. If you find any other markdown that contradicts the HTML design system, the HTML wins — flag the conflict in your PR.

When implementing a new section/component, follow this order:
1. Open the relevant Section Anatomy block in `Rhosyn_Design_System.html`
2. Open the same section in `reference/landing_page.html` to see the live mockup
3. Identify the CMS collection that owns the data
4. Build the component with tokens only; no magic numbers

## Key Files

- `Rhosyn_Design_System.html` — **canonical visual design system (read before any UI work)**
- `reference/landing_page.html` — source HTML mockup the design system was extracted from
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


<!-- BEGIN BEADS INTEGRATION v:1 profile:minimal hash:ca08a54f -->
## Beads Issue Tracker

This project uses **bd (beads)** for issue tracking. Run `bd prime` to see full workflow context and commands.

### Quick Reference

```bash
bd ready              # Find available work
bd show <id>          # View issue details
bd update <id> --claim  # Claim work
bd close <id>         # Complete work
```

### Rules

- Use `bd` for ALL task tracking — do NOT use TodoWrite, TaskCreate, or markdown TODO lists
- Run `bd prime` for detailed command reference and session close protocol
- Use `bd remember` for persistent knowledge — do NOT use MEMORY.md files

## Session Completion

**When ending a work session**, you MUST complete ALL steps below. Work is NOT complete until `git push` succeeds.

**MANDATORY WORKFLOW:**

1. **File issues for remaining work** - Create issues for anything that needs follow-up
2. **Run quality gates** (if code changed) - Tests, linters, builds
3. **Update issue status** - Close finished work, update in-progress items
4. **PUSH TO REMOTE** - This is MANDATORY:
   ```bash
   git pull --rebase
   bd dolt push
   git push
   git status  # MUST show "up to date with origin"
   ```
5. **Clean up** - Clear stashes, prune remote branches
6. **Verify** - All changes committed AND pushed
7. **Hand off** - Provide context for next session

**CRITICAL RULES:**
- Work is NOT complete until `git push` succeeds
- NEVER stop before pushing - that leaves work stranded locally
- NEVER say "ready to push when you are" - YOU must push
- If push fails, resolve and retry until it succeeds
<!-- END BEADS INTEGRATION -->
