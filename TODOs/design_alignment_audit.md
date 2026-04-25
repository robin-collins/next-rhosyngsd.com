# Design System Alignment Audit

> Gap analysis between the current Next.js app and the canonical references:
> [Rhosyn_Design_System.html](file:///home/tech/projects/rhosyngsd.com/Rhosyn_Design_System.html), [ICONS.html](file:///home/tech/projects/rhosyngsd.com/ICONS.html), [CLAUDE.md](file:///home/tech/projects/rhosyngsd.com/CLAUDE.md), [DESIGN.md](file:///home/tech/projects/rhosyngsd.com/DESIGN.md)

---

## 1. Icon System — SVG Symbol Set

> [!CAUTION]
> The design system mandates a single inline `<svg class="svg-defs">` block in the root layout, referenced via `<use href="#icon-name"/>`. The current app does **not** implement this at all.

### What the design system requires
- 22-icon SVG symbol set inlined **once** in [app/(site)/layout.tsx](file:///home/tech/projects/rhosyngsd.com/app/%28site%29/layout.tsx), hidden, at the top of `<body>`
- Icons referenced per-use as `<svg aria-hidden="true"><use href="#s-rose-paw"/></svg>`
- All icons use `currentColor` — color set via CSS `color:` on the `<svg>` element
- Sizing rules: header logo `50×50`, achievement icons `50×50`, detail-chip icons `14×14`, contact icons `24×24`

### Current state
- [app/(site)/layout.tsx](file:///home/tech/projects/rhosyngsd.com/app/%28site%29/layout.tsx) has **no** inline SVG `<defs>` block
- Individual SVG files exist in `assets/inline/` (20 files) — these are referenced by `ICONS.html` but **not used** by the Next.js app
- No `<use href=...>` patterns found in any component TSX files
- The symbol IDs in [Rhosyn_Design_System.html](file:///home/tech/projects/rhosyngsd.com/Rhosyn_Design_System.html) use `#s-` prefix (e.g. `#s-rose-paw`), while [ICONS.html](file:///home/tech/projects/rhosyngsd.com/ICONS.html) references per-file SVGs at `assets/inline/icon-*.svg#icon-*`

### Changes needed

| File | Change |
|------|--------|
| [layout.tsx](file:///home/tech/projects/rhosyngsd.com/app/%28site%29/layout.tsx) | Add the full `<svg style="position:absolute;width:0;height:0" aria-hidden="true"><defs>...</defs></svg>` block (lines 431–527 of Design System HTML) as the first child of `<body>` |
| All landing components | Replace any inline SVGs or icon imports with `<svg aria-hidden="true"><use href="#s-{name}"/></svg>` |
| `ICONS.html` | **Reconcile naming**: ICONS.html uses `#icon-` prefix and per-file references; Design System uses `#s-` prefix in a single sprite. Pick one convention and update both docs |

### ICONS.html vs Design System — Reconciliation

The **20 icons** in [ICONS.html](file:///home/tech/projects/rhosyngsd.com/ICONS.html) are **rebuilt, optically-tuned** versions of the original 22 icons in the Design System. Key differences:

| Aspect | Design System (`Rhosyn_Design_System.html`) | ICONS.html |
|--------|----------------------------------------------|------------|
| Delivery | Single inline `<defs>` block, `#s-*` IDs | Per-file SVGs in `assets/inline/`, `#icon-*` IDs |
| Icon count | 22 (incl. `s-rose-tint` alias) | 20 (purpose-built replacements) |
| Grid | Mixed viewBox sizes (50×50, 60×80, etc.) | Unified grid: 24×24 (utility) / 32×32 (emblem) |
| Stroke | Varies | Consistent 1.5px (line) / 1.75px (arrow/close), round caps/joins |
| Quality | First-pass, adequate | Rebuilt from scratch, optically balanced |

> [!IMPORTANT]
> The ICONS.html set is the **newer, improved** icon library. The Design System's inline `<defs>` block should be **updated** to use the ICONS.html SVG paths. The implementation should use the per-file SVGs as the source but inline them as a single `<defs>` block.

---

## 2. CSS Token Gaps

### Missing tokens in [globals.css](file:///home/tech/projects/rhosyngsd.com/app/globals.css)

| Token | Design System Value | Current State |
|-------|-------------------|---------------|
| `--gsd-graphite` | `#2A2A2A` | **Missing** from `:root` — needed for elevated dark surfaces |
| `--rhosyn-tint` | `#FFF5F5` | **Missing** as a named CSS var (exists as `--rose-tint` instead) — naming mismatch |
| `--hairline` | `rgba(13,13,13,0.08)` | **Missing** — the design system uses this extensively for subtle borders |
| `--warm-white` | `#FEFEFE` | Defined in `:root` ✓ but missing from `@theme inline` block |
| `--radius-lg` | `1rem` (16px) | Defined as `8px` in Tailwind ⚠ — **contradicts** design system which says `1rem` |
| `--radius-pill` | `9999px` | **Missing** from both CSS vars and Tailwind `@theme inline` |
| `--font-mono` | `"JetBrains Mono", ui-monospace, monospace` | **Missing** from CSS vars entirely |

### Tailwind config sync issues in [tailwind.config.ts](file:///home/tech/projects/rhosyngsd.com/tailwind.config.ts)

| Issue | Detail |
|-------|--------|
| `gsd.graphite` missing | Design system has it; Tailwind config doesn't |
| `rhosyn.tint` missing | Design system exports `tint: "#FFF5F5"` in the Tailwind block |
| `borderRadius.lg` = `8px` | Should be `1rem` (16px) per design system (`--radius-lg`) |
| `borderRadius.pill` missing | Should be `9999px` |
| Dual hex ownership | Both CSS vars **and** Tailwind config define hex values independently — CLAUDE.md says "pick one direction" |
| H1 line-height mismatch | Tailwind has `1.1`, design system has `1.2` (line 782) |
| Font-family as string | Tailwind refs `var(--font-cormorant)` but design system says `"Cormorant Garamond", Georgia, serif` directly |

---

## 3. Reduced Motion — Completely Missing

> [!WARNING]
> Zero `prefers-reduced-motion` declarations exist anywhere in the codebase. This is a **hard requirement** from both CLAUDE.md (rule 6) and the Design System (Motion section + Accessibility section).

### Required changes

```css
/* Add to globals.css */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

Additionally:
- `.fade-in`, `.fade-in-left`, `.fade-in-right` must default to their **final state** (opacity: 1, transform: none) when reduced motion is active
- Hero image fade must resolve immediately to `opacity: 0.7`
- Testimonial carousel must not auto-advance
- Counter count-up must show the final number immediately

---

## 4. Accessibility Gaps

### Focus rings
- **No** `focus-visible` styles found anywhere in the codebase
- Design system specifies: `outline: 2px solid var(--rhosyn-red); outline-offset: 2px` on `:focus-visible` for all interactive elements

### Skip link
- **No** skip-to-content link found
- Required: `<a href="#main" class="visually-hidden focus:not-visually-hidden">Skip to content</a>` as first focusable element

### ARIA patterns
- Testimonial carousel needs `aria-roledescription="carousel"`, dot nav as `role="tab"`
- Gallery lightbox needs `role="dialog" aria-modal="true"`, focus trap, Esc/arrow-key support
- Dog section tab pills need `role="tablist"` / `role="tab"` / `aria-selected` / `aria-controls`
- Mobile drawer needs `aria-expanded` + `aria-controls` on toggle, `role="dialog" aria-modal="true"` on drawer

---

## 5. Color-on-Surface Violations

> [!IMPORTANT]
> `--rhosyn-red` (#B22234) fails AA contrast on `--gsd-charcoal` (#1A1A1A) at **3.0:1**. Use `--rhosyn-light` (#E8505B) instead for red text/icons on dark surfaces.

### Audit needed across all dark-surface components:
- Hero section (charcoal background)
- Achievements section (charcoal background)
- Gallery section (charcoal background)
- Contact section (charcoal background)
- Footer (black background)

Any instance of `var(--rhosyn-red)` used as text or icon color on these dark surfaces must be changed to `var(--rhosyn-light)`.

---

## 6. Layout & Section Anatomy Gaps

### Section rhythm
The design system specifies strict spacing:

| Element | Required | Status |
|---------|----------|--------|
| Page section vertical padding | `--space-3xl` (128px) top & bottom | ⚠ Audit needed |
| Section header → content gap | `--space-2xl` (80px) | ⚠ Audit needed |
| Card grid gap | `--space-lg` (32px), mobile `--space-md` | ⚠ Audit needed |
| Container max-width | `1400px` | ✓ Defined in globals.css |

### Typography pairing rule
> Cormorant headings always anchor to a Montserrat label or eyebrow above them. The label/eyebrow is small, uppercase, tracked-out — it cues "this is editorial" before the serif lands. Don't omit it.

Every section needs this pattern verified.

---

## 7. Button Variant Alignment

### Current state
[globals.css](file:///home/tech/projects/rhosyngsd.com/app/globals.css) defines `.btn-primary`, `.btn-secondary`, `.btn-gold`, `.btn-ghost` — naming uses hyphens.

### Design system
Uses `.btn--primary`, `.btn--secondary`, `.btn--gold`, `.btn--ghost` — BEM double-hyphen notation.

| Issue | Current | Required |
|-------|---------|----------|
| Naming convention | `.btn-primary` | `.btn--primary` (or pick one and be consistent) |
| Border on btn-ghost | Missing `backdrop-filter: blur(10px)` | ✓ Actually present in globals.css |
| Gold hover | Not implemented | `translateY(-2px)` + gradient peak brighter |
| One size only | Not enforced | Spec says `padding: 1rem 2rem`, `font-size: 0.875rem`, `letter-spacing: 0.05em` — no small/large variants |

---

## 8. Logo Hover Behavior

The design system specifies the header logo mark rotates `10deg` and scales `1.05` on hover (`transition: transform 0.4s var(--ease-smooth)`). The wordmark stays still. This needs to be verified in [LandingHeader](file:///home/tech/projects/rhosyngsd.com/components/landing) component.

---

## 9. `@theme inline` Block Completeness

The [globals.css](file:///home/tech/projects/rhosyngsd.com/app/globals.css) `@theme inline` block (lines 86–157) is **incomplete** relative to the design system:

| Missing from `@theme inline` | Notes |
|-------------------------------|-------|
| `--color-gsd-graphite` | `#2A2A2A` — elevated dark surfaces |
| `--color-rhosyn-tint` | `#FFF5F5` — alias for rose-tint |
| `--radius-pill` | `9999px` |
| `--color-hairline` | `rgba(13,13,13,0.08)` |
| Font mono | `--font-mono` |

---

## 10. Tailwind Config — Dual Source of Truth Problem

> [!WARNING]
> Both `app/globals.css` (`:root` block) and `tailwind.config.ts` independently define hex color values. CLAUDE.md rule 2 says: "pick one direction — don't have both define raw hex independently."

### Recommended approach
CSS vars own the values. Tailwind references them:
```ts
// tailwind.config.ts
colors: {
  rhosyn: {
    red: "var(--rhosyn-red)",
    // etc.
  }
}
```

This is a larger refactor but prevents drift.

---

## 11. Admin Components — Out of Scope

The hardcoded hex values found in `components/admin/` (PedigreePreview, DogsListView, LinebreedingField) are **PayloadCMS admin panel** components. Per CLAUDE.md, admin uses its own theme. These are **not** design system violations — they're intentionally separate.

---

## Priority Order

| Priority | Area | Effort | Impact |
|----------|------|--------|--------|
| 🔴 P0 | Icon system — inline SVG `<defs>` in layout | Medium | Foundation for all icon usage |
| 🔴 P0 | Reduced motion support | Small | Accessibility compliance |
| 🔴 P0 | Missing CSS tokens (`--gsd-graphite`, `--hairline`, `--radius-pill`, `--font-mono`) | Small | Token completeness |
| 🟡 P1 | Focus ring styles (`:focus-visible`) | Small | Accessibility |
| 🟡 P1 | Skip-to-content link | Small | Accessibility |
| 🟡 P1 | Color-on-surface audit (red on dark) | Medium | Contrast compliance |
| 🟡 P1 | `--radius-lg` fix (`8px` → `1rem`) in Tailwind | Trivial | Token correctness |
| 🟡 P1 | ICONS.html → Design System reconciliation | Medium | Icon fidelity |
| 🟠 P2 | ARIA patterns (carousel, lightbox, tabs, drawer) | Large | Accessibility |
| 🟠 P2 | Dual hex source resolution | Medium | Maintainability |
| 🟠 P2 | Section spacing rhythm audit | Medium | Visual fidelity |
| ⚪ P3 | Button naming convention alignment | Trivial | Consistency |
| ⚪ P3 | Logo hover behavior verification | Trivial | Polish |
| ⚪ P3 | Typography pairing rule audit | Medium | Visual fidelity |
| ⚪ P3 | H1 line-height correction (1.1 → 1.2) | Trivial | Typography accuracy |

---

## Files Requiring Changes

| File | Changes |
|------|---------|
| [app/(site)/layout.tsx](file:///home/tech/projects/rhosyngsd.com/app/%28site%29/layout.tsx) | Add SVG `<defs>` block, skip link |
| [app/globals.css](file:///home/tech/projects/rhosyngsd.com/app/globals.css) | Add missing tokens, reduced motion media query, focus-visible styles, fix `--radius-lg` |
| [tailwind.config.ts](file:///home/tech/projects/rhosyngsd.com/tailwind.config.ts) | Add `gsd.graphite`, `rhosyn.tint`, `radius-pill`, fix `borderRadius.lg`, fix H1 line-height |
| Landing section components | Adopt `<use href>` icons, audit color-on-surface, verify section spacing, add ARIA attributes |
| Testimonial carousel | Add `prefers-reduced-motion` behavior, ARIA roledescription |
| Gallery lightbox | Add dialog role, focus trap, keyboard nav |
| Dog tabs | Add tablist/tab ARIA |
| Mobile drawer | Add aria-expanded, dialog role, focus trap |
