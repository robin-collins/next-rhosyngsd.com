# rhosyngsd.com Implementation Plan

## Overview

This plan covers the migration from legacy PHP/MariaDB to Next.js 16 + PostgreSQL + PayloadCMS for the Rhosyn German Shepherds kennel website (~53,000 dog records).

## Phase Summary

| Phase       | Priority | Description                 | Tasks    |
| ----------- | -------- | --------------------------- | -------- |
| **Phase 1** | P1       | Foundation & Infrastructure | 6 tasks  |
| **Phase 2** | P1       | Database & Data Layer       | 7 tasks  |
| **Phase 3** | P1       | Core Dog Features           | 10 tasks |
| **Phase 4** | P2       | Featured Listings           | 4 tasks  |
| **Phase 5** | P2       | Content Management          | 6 tasks  |
| **Phase 6** | P2       | Contact & Engagement        | 4 tasks  |
| **Phase 7** | P3       | Print & Export              | 3 tasks  |
| **Phase 8** | P3       | Legal & SEO                 | 4 tasks  |
| **Phase 9** | P4       | Polish & Launch             | 4 tasks  |

---

## Phase 1: Foundation & Infrastructure (P1)

**Ready to start - no blockers**

| ID    | Task                                         | Dependencies |
| ----- | -------------------------------------------- | ------------ |
| `brt` | Setup Docker Compose stack                   | None         |
| `boo` | Configure Next.js 16 with TypeScript         | None         |
| `p8l` | Configure Tailwind CSS v4 with design tokens | boo          |
| `ttg` | Integrate PayloadCMS                         | boo          |
| `08n` | Setup Google Fonts                           | boo          |
| `6mk` | Configure Zod validation schemas             | boo          |
| `9xh` | Setup Zustand state management               | boo          |

**Critical Path:** Docker → Schema → All database work

---

## Phase 2: Database & Data Layer (P1)

| ID    | Task                                     | Dependencies |
| ----- | ---------------------------------------- | ------------ |
| `ej4` | Implement PostgreSQL schema              | brt          |
| `6wn` | Create normalize_dog_name() function     | ej4          |
| `gd5` | Setup pg_trgm extension for fuzzy search | ej4          |
| `dpj` | Create database views                    | ej4          |
| `hy6` | Configure PayloadCMS collections         | ttg          |
| `zuo` | Build data migration scripts             | ej4, hy6     |
| `bp5` | Configure ValKey caching layer           | brt          |

**Critical Path:** Schema → Functions → Migration

---

## Phase 3: Core Dog Features (P1)

| ID    | Task                                  | Dependencies       |
| ----- | ------------------------------------- | ------------------ |
| `331` | Create photo slideshow component      | p8l                |
| `1v6` | Build pedigree recursive CTE query    | ej4                |
| `gfn` | Build 5-generation pedigree viewer    | 1v6                |
| `l6t` | Implement linebreeding analysis       | 1v6                |
| `tle` | Implement global dog search           | 6wn, gd5           |
| `tbv` | Add progeny search filter             | tle                |
| `tig` | Add sibling search filter             | tle                |
| `suc` | Create related dogs component         | tbv, tig           |
| `wlv` | Create dog card component             | 331, p8l           |
| `ooz` | Build dog profile page (/dogs/[slug]) | 331, gfn, suc, zuo |

**Critical Path:** CTE → Pedigree → Profile Page

---

## Phase 4: Featured Listings (P2)

| ID    | Task                                | Dependencies |
| ----- | ----------------------------------- | ------------ |
| `eip` | Build stud dogs page                | wlv          |
| `20t` | Build breeding females page         | wlv          |
| `c1a` | Build excellent graded animals page | wlv          |
| `sy1` | Build front page slideshow          | p8l          |

---

## Phase 5: Content Management (P2)

| ID    | Task                            | Dependencies |
| ----- | ------------------------------- | ------------ |
| `n4m` | Build breed articles section    | hy6          |
| `9xt` | Build news & archives section   | hy6          |
| `jdh` | Build about Rhosyn section      | hy6          |
| `m8t` | Build FAQ system                | hy6          |
| `voe` | Build encyclopedia/glossary     | hy6          |
| `9kb` | Build for-sale listings section | hy6          |

---

## Phase 6: Contact & Engagement (P2)

| ID    | Task                                       | Dependencies |
| ----- | ------------------------------------------ | ------------ |
| `lq3` | Configure SMTP email sending               | None         |
| `1eq` | Implement rate limiting                    | None         |
| `n3q` | Build contact form with email verification | lq3, 1eq     |
| `byv` | Build newsletter signup                    | lq3          |

---

## Phase 7: Print & Export (P3)

| ID    | Task                         | Dependencies |
| ----- | ---------------------------- | ------------ |
| `829` | Create print stylesheets     | gfn, ooz     |
| `ail` | Build PDF pedigree export    | gfn          |
| `m03` | Implement image watermarking | ttg          |

---

## Phase 8: Legal & SEO (P3)

| ID    | Task                                        | Dependencies |
| ----- | ------------------------------------------- | ------------ |
| `haz` | Build legal pages (Terms, Privacy, Cookies) | hy6          |
| `ha8` | Generate XML sitemap                        | ooz          |
| `cyu` | Implement meta tags and SEO optimization    | ooz          |
| `5x1` | Setup robots.txt                            | ha8          |

---

## Phase 9: Polish & Launch (P4)

| ID    | Task                                 | Dependencies  |
| ----- | ------------------------------------ | ------------- |
| `wul` | Build responsive header/footer       | 08n, p8l      |
| `9fa` | Build landing page                   | sy1, wlv, wul |
| `7j3` | Add click-to-call phone display      | wul           |
| `hbe` | Create maintenance page              | brt           |
| `cch` | Configure automated database backups | ej4           |
| `3gn` | Integrate privacy-focused analytics  | 9fa           |
| `6ek` | Performance optimization             | 9fa           |

---

## Starting Point

Run `bd ready` to see available work. Begin with:

1. **`brt`** - Setup Docker Compose stack (unlocks database work)
2. **`boo`** - Configure Next.js 16 (unlocks frontend work)
3. **`lq3`** - Configure SMTP (unlocks contact features)
4. **`1eq`** - Implement rate limiting (unlocks contact form)

These four tasks can be worked in parallel.

---

## Dependency Graph Highlights

```
Docker (brt) ──┬── Schema (ej4) ──┬── Functions (6wn, gd5)
               │                  ├── Views (dpj)
               │                  ├── Migration (zuo)
               │                  └── Backups (cch)
               │
               ├── ValKey (bp5)
               └── Maintenance (hbe)

Next.js (boo) ─┬── PayloadCMS (ttg) ── Collections (hy6) ── Content pages
               │                                         ── Migration (zuo)
               │
               ├── Tailwind (p8l) ──┬── Slideshow (331) ── Card (wlv)
               │                    ├── Front slideshow (sy1)
               │                    └── Header/footer (wul)
               │
               ├── Fonts (08n) ── Header/footer (wul)
               ├── Zod (6mk)
               └── Zustand (9xh)

Schema (ej4) ── CTE (1v6) ──┬── Pedigree (gfn) ── PDF export (ail)
                            └── Linebreeding (l6t)

Search (tle) ──┬── Progeny (tbv) ─┬── Related dogs (suc)
               └── Siblings (tig) ─┘

Profile (ooz) ──┬── Sitemap (ha8) ── robots.txt (5x1)
                ├── SEO (cyu)
                └── Print CSS (829)

Landing (9fa) ──┬── Analytics (3gn)
                └── Performance (6ek)
```

---

## Commands Reference

```bash
bd ready              # Find available work
bd show <id>          # View task details
bd update <id> --status in_progress  # Start work
bd close <id>         # Complete task
bd blocked            # See blocked tasks
bd stats              # Project overview
```

---

## Statistics

- **Total Tasks:** 61 open
- **Ready to Work:** 13 (including epics)
- **Blocked:** 48
- **Estimated Phases:** 9

Generated: 2026-01-14
