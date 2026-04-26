# Design System Alignment Audit — CLOSED

> This audit was completed on 2026-04-26 and superseded by work tracked in beads.

## Closed beads issues

- **rhosyn-iae** — Add missing CSS tokens to app/globals.css
- **rhosyn-rgr** — Fix --radius-lg from 8px to 1rem
- **rhosyn-ko9** — Add prefers-reduced-motion support
- **rhosyn-u2q** — Migrate assets/inline SVGs to public/icons + rewrite icon components
- **rhosyn-3zs** — Add :focus-visible outline styles
- **rhosyn-yua** — Add .visually-hidden utility class
- **rhosyn-coh** — Add skip-to-content link in site layout
- **rhosyn-qvm** — Sync tailwind.config.ts with design-system tokens
- **rhosyn-57b** — Replace text-rhosyn-red with text-rhosyn-light on dark surfaces
- **rhosyn-y5v** — Add ARIA patterns to TestimonialsSection carousel
- **rhosyn-jgy** — Add dialog ARIA + focus trap to GallerySection lightbox
- **rhosyn-x2g** — Add ARIA to LandingMobileNav drawer
- **rhosyn-9cu** — Audit section spacing rhythm across landing sections
- **rhosyn-znt** — Typography pairing audit
- **rhosyn-7h9** — Button naming decision
- **rhosyn-0mj** — Logo hover verification

## Remaining / deferred

- **rhosyn-5l8** (P2) — Resolve dual source-of-truth for color tokens (tokens own values in `:root`; Tailwind references via `var()`). Deferred until next design-system refresh.

See `git log --grep="design-system"` and `git log --grep="a11y"` for implementation detail. The canonical design contract remains `Rhosyn_Design_System.html`.
