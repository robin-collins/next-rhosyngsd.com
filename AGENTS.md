# Agent Instructions

This project uses **bd** (beads) for issue tracking. Run `bd onboard` to get started.

## Quick Reference

```bash
bd ready              # Find available work
bd show <id>          # View issue details
bd update <id> --status in_progress  # Claim work
bd close <id>         # Complete work
bd sync               # Sync with git
```

## Design Fidelity (read before any UI work)

The canonical visual design system for this project is **`Rhosyn_Design_System.html`** in the repository root. Open it before starting any UI, layout, styling, or component work. The companion source mockup is `reference/landing_page.html`.

**Hard rules:**

1. No hard-coded hex codes, rem values, font families, or shadows in components — always reference the tokens defined per `Rhosyn_Design_System.html → Token Export` (mirrored in `app/globals.css` and `tailwind.config.ts`).
2. Use the SVG icon symbol set (`Rhosyn_Design_System.html → Iconography`) — inline the `<defs>` once in `app/layout.tsx` and reference via `<use href="#icon-…"/>`. Do not import per-icon SVGs.
3. `--rhosyn-red` fails AA on `--gsd-charcoal` and `--gsd-black` — use `--rhosyn-light` for red text/icons on dark surfaces. Gold is recognition-only; never an interactive primary.
4. Every entry animation must default to its final state under `prefers-reduced-motion: reduce`.
5. Each Section Anatomy in the design system names its CMS surface fields — map to the existing PayloadCMS collections (`heritage-timeline`, `achievement-stats`, `testimonials`, `dogs`, `dog-photos`, `media`, `SiteSettings`). Do not invent new collections without checking the schema first.
6. If markdown documentation contradicts `Rhosyn_Design_System.html`, the HTML wins — flag the conflict in your PR.

## Landing the Plane (Session Completion)

**When ending a work session**, you MUST complete ALL steps below. Work is NOT complete until `git push` succeeds.

**MANDATORY WORKFLOW:**

1. **File issues for remaining work** - Create issues for anything that needs follow-up
2. **Run quality gates** (if code changed) - Tests, linters, builds
3. **Update issue status** - Close finished work, update in-progress items
4. **PUSH TO REMOTE** - This is MANDATORY:
   ```bash
   git pull --rebase
   bd sync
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
