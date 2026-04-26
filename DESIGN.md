# Design System

> **The canonical, authoritative design system for this project is `Rhosyn_Design_System.html` in the repository root.** Open it in a browser and read it end-to-end before writing or modifying any component, page, layout, or stylesheet. This markdown file is a stub pointer — the HTML document supersedes any conflicting guidance in markdown form.

## Naming Decisions

**Button class naming:** Single-hyphen convention (`.btn-primary`, `.btn-secondary`, `.btn-gold`, `.btn-ghost`). This aligns with the implementation in `app/globals.css` and is more natural in Tailwind-adjacent codebases. The design system HTML was updated on 2026-04-26 to match the code convention.

## Where to look

| For…                                          | Open                                                  |
| --------------------------------------------- | ----------------------------------------------------- |
| Color tokens (CSS vars + Tailwind theme)      | `Rhosyn_Design_System.html` → **Token Export**        |
| Typography specimens & pairing rules          | `Rhosyn_Design_System.html` → **Typography**          |
| Spacing scale, radii, shadows                 | `Rhosyn_Design_System.html` → **Spacing & Radii**     |
| Logo lockup variants                          | `Rhosyn_Design_System.html` → **Logo Lockup**         |
| Button variants & specs                       | `Rhosyn_Design_System.html` → **Buttons**             |
| Full SVG icon symbol set (22 icons)           | `Rhosyn_Design_System.html` → **Iconography**         |
| Motion / animation catalog & easing curves    | `Rhosyn_Design_System.html` → **Motion Guidelines**   |
| Section-by-section anatomy + CMS surfaces     | `Rhosyn_Design_System.html` → **Page Anatomy**        |
| Accessibility (contrast matrix, ARIA, forms)  | `Rhosyn_Design_System.html` → **Accessibility**       |
| Imagery aspects, loading, alt-text patterns   | `Rhosyn_Design_System.html` → **Imagery & Media**     |
| The source mockup (visual ground truth)       | `reference/landing_page.html`                         |

## At-a-glance summary (do NOT use as the source of truth)

The full token set, usage rules, and edge cases live in the HTML. The summary below is a quick recall for context — it is intentionally incomplete.

- **Mode:** light primary; charcoal/black for hero, achievements, gallery, contact, footer
- **Display family:** Cormorant Garamond (Headings, italic ledes, dog names, testimonial quotes)
- **Body family:** Montserrat (body, navigation, labels, buttons, form fields)
- **Primary brand:** Welsh Rose `#B22234` (use `#E8505B` `--rhosyn-light` on charcoal — primary red fails AA on dark)
- **Secondary brand:** Championship Gold `#D4AF37` (recognition only — never interactive primary)
- **GSD coat:** `#0D0D0D` / `#1A1A1A` / `#2A2A2A` / tan `#C4A35A`
- **Surface neutrals:** `#FFFAF0` (default body), `#FDF5E6` (heritage), `#FFF5F5` (rose tint), `#F5F0EB` (chips)
- **Roundedness:** subtle — default `--radius-md` `4px`; pill (`9999px`) for chips only
- **Spacing:** 7-step rem scale from `--space-xs` (4px) to `--space-3xl` (128px)
- **Easings:** `--ease-smooth` (UI), `--ease-elegant` (entry), `--ease-bounce` (sparingly)

## Implementation rules (enforced)

1. **Tokens only.** No hard-coded hex codes, rem values, font families, or shadows in components.
2. **Two formats, one source of truth.** CSS vars in `app/globals.css` and Tailwind theme in `tailwind.config.ts` must stay in sync.
3. **Icon symbol set.** Inline the `<svg class="svg-defs">` block once in `app/layout.tsx`; reference per-use via `<use href="#icon-…"/>`.
4. **Color-on-surface enforcement.** `--rhosyn-red` is forbidden as text/icon color on `--gsd-charcoal` or `--gsd-black`. Use `--rhosyn-light`.
5. **Reduced motion.** All entry animations resolve to their final state under `prefers-reduced-motion: reduce`.
6. **CMS surfaces.** Each Page Anatomy section in the HTML names its expected CMS fields. Map to the existing collections — do not invent new ones without checking the schema.

## Updating the design system

Treat `Rhosyn_Design_System.html` as a versioned design contract. Changes to tokens, type, motion curves, or section anatomy should be made by:

1. Editing `Rhosyn_Design_System.html` first (the contract).
2. Mirroring the change into `app/globals.css` AND `tailwind.config.ts` in the same PR.
3. Bumping the version line in the sidebar of the HTML file (`v1.0 · April 2026 → v1.1 · …`).
4. Running through `Rhosyn_Design_System.html` visually to confirm nothing else broke.

---

*This stub replaced the previous freeform `DESIGN.md` summary on 2026-04-25. The HTML design system supersedes all earlier markdown design notes.*
