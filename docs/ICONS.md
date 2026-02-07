# Icon Reference

Complete catalog of all icons, SVGs, and visual assets used across the Rhosyn German Shepherds website. Covers custom icon components, third-party Lucide icons, inline SVGs, static SVG files, and data-URI placeholders.

---

## Table of Contents

1. [Usage](#usage)
2. [Custom Icon Library (`components/icons/`)](#custom-icon-library)
   - 2.1 [Brand Icons](#brand-icons) — Rose, paw, GSD silhouettes
   - 2.2 [Award Icons](#award-icons) — Rosette, medal, trophy, star, certificate
   - 2.3 [Health Icons](#health-icons) — Hip, DNA, shield, heart-paw
   - 2.4 [UI Icons](#ui-icons) — Phone, email, location, calendar, quote, user, close, arrow, external link
   - 2.5 [Unused Custom Icons](#unused-custom-icons)
3. [Lucide React Icons](#lucide-react-icons)
   - 3.1 [Header & Navigation](#header--navigation)
   - 3.2 [Landing Page Sections](#landing-page-sections)
   - 3.3 [Search Components](#search-components)
   - 3.4 [Content Pages](#content-pages)
   - 3.5 [Newsletter Components](#newsletter-components)
   - 3.6 [Footer](#footer)
4. [Inline SVGs (One-Off)](#inline-svgs-one-off)
   - 4.1 [Navigation & UI Chrome](#navigation--ui-chrome)
   - 4.2 [Dog Pages](#dog-pages)
   - 4.3 [Content & Articles](#content--articles)
   - 4.4 [Data Visualizations](#data-visualizations)
   - 4.5 [Decorative & Watermark](#decorative--watermark)
5. [Static SVG Files (`public/`)](#static-svg-files)
6. [Base64 / Data-URI SVGs](#base64--data-uri-svgs)
7. [Icon Sizing Guide](#icon-sizing-guide)
8. [Color Reference](#color-reference)
9. [Adding New Icons](#adding-new-icons)

---

## Usage

Import custom icons from the central barrel file:

```tsx
import { RosePawIcon, TrophyIcon } from "@/components/icons";

<RosePawIcon className="w-8 h-8 text-rhosyn-red" />
<TrophyIcon className="w-6 h-6 text-gold" />
```

Import Lucide icons directly:

```tsx
import { Search, Phone, Mail } from "lucide-react";

<Search className="h-5 w-5" />
```

All custom icons:

- Accept standard SVG props (`className`, `style`, etc.)
- Use `currentColor` for fill/stroke (inherit from `text-*` classes)
- Include `aria-hidden="true"` by default

---

## Custom Icon Library

All custom icons live in `components/icons/` and are exported via `components/icons/index.ts`.

### Brand Icons

Located in `components/icons/BrandIcons.tsx`

| Icon           | Component           | ViewBox     | Design Description                                                                                | Status   |
| -------------- | ------------------- | ----------- | ------------------------------------------------------------------------------------------------- | -------- |
| Rose           | `RoseIcon`          | 0 0 100 100 | Stylized rose flower — layered oval petals with a centre ellipse at 30% opacity. Represents "Rhosyn" (Welsh for rose). | Unused   |
| Rose + Paw     | `RosePawIcon`       | 0 0 100 100 | Rose bloom on top with five paw-print shapes below (two large toe pads, two small toe pads, one main pad ellipse). Primary brand logo. | **Used** |
| Rose Paw Logo  | `RosePawLogoIcon`   | 0 0 50 50   | Ellipse-petaled rose with paw hint — softer variant used as animated header logo. Uses overlapping rotated ellipses for petals. | **Used** |
| GSD Silhouette | `GsdSilhouetteIcon` | 0 0 100 80  | Full-body German Shepherd in show stack stance. Filled single-path silhouette with eye circle detail. | Unused   |
| GSD Head       | `GsdHeadIcon`       | 0 0 80 80   | German Shepherd head portrait — angular skull with erect ears, two eye circles, and triangular nose/muzzle area. | Unused   |
| GSD Head Soft  | `GsdHeadSoftIcon`   | 0 0 60 60   | Softer rounded GSD head silhouette with oval shape, two eyes, snout area. Rendered at 40% opacity. | **Used** |
| Rose Watermark | `RoseWatermarkIcon` | 0 0 100 100 | Simple filled circle — used as large background watermark at very low opacity. | **Used** |
| Paw Print      | `PawIcon`           | 0 0 50 50   | Classic dog paw print — one large oval main pad with four circular toe pads above.                | Unused   |

**Actual usage:**

| Component           | Used In                           | Visual Cue                              |
| ------------------- | --------------------------------- | --------------------------------------- |
| `RosePawIcon`       | `FooterSection.tsx`               | Brand logo in footer, `w-12 h-12`      |
| `RosePawLogoIcon`   | `LandingHeader.tsx`               | Animated header logo with hover effects |
| `GsdHeadSoftIcon`   | `HeritageSection.tsx`             | Decorative GSD head placeholder         |
| `RoseWatermarkIcon` | `HeritageSection.tsx`             | Background watermark at 3% opacity      |

---

### Award Icons

Located in `components/icons/AwardIcons.tsx`

| Icon        | Component         | ViewBox   | Design Description                                                                                          | Status   |
| ----------- | ----------------- | --------- | ----------------------------------------------------------------------------------------------------------- | -------- |
| Rosette     | `RosetteIcon`     | 0 0 60 80 | Championship rosette — filled circle with stroked inner ring, "1" text centred, trailing ribbon tails below. | **Used** |
| Medal       | `MedalIcon`       | 0 0 50 70 | Hanging medal — V-shaped ribbon at top tapering to a stem, with a circular medal disc at bottom (70% opacity inner circle). | **Used** |
| Trophy      | `TrophyIcon`      | 0 0 60 70 | Classic trophy cup — wide bowl with side handles, tapered stem, and rectangular base. Single filled path.    | **Used** |
| Star        | `StarIcon`        | 0 0 50 50 | Five-pointed star — single filled polygon.                                                                   | Unused   |
| Certificate | `CertificateIcon` | 0 0 60 50 | Document rectangle with inner content area (30% opacity), circular seal overlapping bottom-right with a small star inside. | **Used** |

**Actual usage:**

| Component         | Used In              | Visual Cue                                        |
| ----------------- | -------------------- | ------------------------------------------------- |
| `RosetteIcon`     | `HealthSection.tsx`  | Achievement badge for breed show wins              |
| `MedalIcon`       | `HealthSection.tsx`  | Achievement badge for championship titles          |
| `TrophyIcon`      | `HealthSection.tsx`  | Achievement badge for National Class Winners count |
| `CertificateIcon` | `HealthSection.tsx`  | Achievement badge for GSDC certifications          |
| `CertificateIcon` | `PuppiesSection.tsx` | Guarantee badge for puppy documentation            |

---

### Health Icons

Located in `components/icons/HealthIcons.tsx`

| Icon         | Component         | ViewBox   | Design Description                                                                                                     | Status   |
| ------------ | ----------------- | --------- | ---------------------------------------------------------------------------------------------------------------------- | -------- |
| Hip          | `HipIcon`         | 0 0 60 50 | X-ray style hip joint — two stroked ellipses (left/right hip sockets) connected by a thick horizontal bar, with filled circle ball joints inside each. | **Used** |
| DNA          | `DnaIcon`         | 0 0 40 60 | Double helix — two sinusoidal stroked paths interweaving vertically, with five horizontal rungs connecting them.        | **Used** |
| Shield Check | `ShieldCheckIcon` | 0 0 50 60 | Filled shield shape with a white polyline checkmark centred inside. Conveys verified/guaranteed status.                 | **Used** |
| Heart Paw    | `HeartPawIcon`    | 0 0 60 55 | Filled heart shape with a white paw print overlay (main pad ellipse + four toe circles) at 50% opacity inside.          | **Used** |

**Actual usage:**

| Component         | Used In              | Visual Cue                                                  |
| ----------------- | -------------------- | ----------------------------------------------------------- |
| `HipIcon`         | `HealthSection.tsx`  | Hip dysplasia score badge (HD-A/HD-B ratings)               |
| `DnaIcon`         | `HealthSection.tsx`  | Genetic testing results badge                               |
| `ShieldCheckIcon` | `HealthSection.tsx`  | Health guarantee / breed survey certification badge          |
| `ShieldCheckIcon` | `PuppiesSection.tsx` | Puppy health guarantee badge                                |
| `ShieldCheckIcon` | `FooterSection.tsx`  | Verified breeder trust signal in footer                     |
| `HeartPawIcon`    | `PuppiesSection.tsx` | Emotional "raised with love" puppy care badge               |

---

### UI Icons

Located in `components/icons/UIIcons.tsx`

| Icon          | Component          | ViewBox   | Design Description                                                                                       | Status   |
| ------------- | ------------------ | --------- | -------------------------------------------------------------------------------------------------------- | -------- |
| Phone         | `PhoneIcon`        | 0 0 50 50 | Classic telephone handset — curved receiver shape, single filled path.                                   | **Used** |
| Email         | `EmailIcon`        | 0 0 60 45 | Envelope — filled rectangle with white V-shaped fold line (polyline at 50% opacity).                      | **Used** |
| Location      | `LocationIcon`     | 0 0 40 55 | Map pin — teardrop/pin shape with white circle cutout inside (50% opacity).                               | **Used** |
| Calendar      | `CalendarIcon`     | 0 0 50 50 | Calendar — filled rectangle with two top binding tabs, horizontal divider line, and six date grid cells.   | Unused   |
| Quote         | `QuoteIcon`        | 0 0 50 40 | Double quotation marks — two block-style curly opening quote shapes side by side.                         | **Used** |
| User          | `UserIcon`         | 0 0 50 50 | Person silhouette — filled circle head with filled semicircular body/shoulders below.                     | **Used** |
| Close         | `CloseIcon`        | 0 0 40 40 | X mark — two diagonal stroked lines with round caps crossing at centre.                                   | Unused   |
| Arrow Right   | `ArrowRightIcon`   | 0 0 40 40 | Right chevron — stroked polyline angled right with round caps and joins.                                  | Unused   |
| External Link | `ExternalLinkIcon` | 0 0 40 40 | External link — arrow pointing out of a rounded rectangle (box with top-right corner open, diagonal arrow). | Unused   |

**Actual usage:**

| Component      | Used In                | Visual Cue                                       |
| -------------- | ---------------------- | ------------------------------------------------ |
| `PhoneIcon`    | `ContactSection.tsx`   | Phone number contact card icon                   |
| `PhoneIcon`    | `FooterSection.tsx`    | Phone link in footer contact info                |
| `EmailIcon`    | `ContactSection.tsx`   | Email address contact card icon                  |
| `EmailIcon`    | `FooterSection.tsx`    | Email link in footer contact info                |
| `LocationIcon` | `ContactSection.tsx`   | Physical address contact card icon               |
| `LocationIcon` | `FooterSection.tsx`    | Kennel location in footer                        |
| `QuoteIcon`    | `TestimonialsSection.tsx` | Large decorative quote mark on testimonial cards |
| `UserIcon`     | `TestimonialsSection.tsx` | Author avatar placeholder on testimonial cards   |

### Unused Custom Icons

The following 7 icons are exported from `components/icons/index.ts` but not imported anywhere in the codebase:

- `RoseIcon` — Intended for decorative accents and watermarks
- `GsdSilhouetteIcon` — Intended for dog profile placeholders
- `GsdHeadIcon` — Intended for avatar placeholders (the softer `GsdHeadSoftIcon` variant is used instead)
- `PawIcon` — Intended for decorative bullets and paw trail effects
- `StarIcon` — Intended for ratings and excellence indicators (Lucide `Star` is used instead)
- `CalendarIcon` — Intended for date displays (Lucide `Calendar` is used instead)
- `CloseIcon` — Intended for modal dismiss (Lucide `X` is used instead)
- `ArrowRightIcon` — Intended for "learn more" links (Lucide `ChevronRight` is used instead)
- `ExternalLinkIcon` — Intended for external links

---

## Lucide React Icons

The project uses [Lucide React](https://lucide.dev/) (`lucide-react`) as its third-party icon library. 30 distinct icons are imported across 18 files.

### Header & Navigation

| Icon       | Component(s)                          | Visual Cue                                |
| ---------- | ------------------------------------- | ----------------------------------------- |
| `Search`   | `LandingHeader.tsx`, `SearchBar.tsx`  | Search input magnifying glass             |
| `Loader2`  | `LandingHeader.tsx`, `SearchBar.tsx`  | Spinning loader during search             |
| `X`        | `LandingHeader.tsx`, `SearchBar.tsx`, `SearchModal.tsx`, `MobileNav.tsx` | Clear/close button |
| `Menu`     | `Header.tsx`                          | Hamburger menu toggle (site pages)        |
| `Phone`    | `Header.tsx`, `MobileNav.tsx`, `HeroSection.tsx` | Phone CTA in headers and hero  |
| `BookOpen` | `LandingHeader.tsx`                   | "Our Story" nav dropdown icon             |
| `Trophy`   | `LandingHeader.tsx`                   | "Achievements" nav dropdown icon          |
| `Crown`    | `LandingHeader.tsx`                   | "Stud Dogs" nav dropdown icon             |
| `Heart`    | `LandingHeader.tsx`                   | "Females" nav dropdown icon               |
| `Baby`     | `LandingHeader.tsx`                   | "Puppies" nav dropdown icon               |
| `ShieldCheck` | `LandingHeader.tsx`                | "Health" nav dropdown icon                |
| `Mail`     | `LandingHeader.tsx`, `HeroSection.tsx` | "Contact" nav icon / hero email CTA      |
| `Send`     | `LandingHeader.tsx`, `Footer.tsx`     | "Inquire Now" button / newsletter submit  |

### Landing Page Sections

| Icon       | Component(s)              | Visual Cue                                  |
| ---------- | ------------------------- | ------------------------------------------- |
| `Award`    | `HeroSection.tsx`, `AchievementsSection.tsx` | Hero stat badge / achievement cards |
| `Calendar` | `AchievementsSection.tsx` | "Years of excellence" achievement stat      |
| `Trophy`   | `AchievementsSection.tsx` | "National Class Winners" achievement stat   |
| `Medal`    | `AchievementsSection.tsx` | Championship title achievement stat         |
| `FileCheck`| `AchievementsSection.tsx` | Breed survey / certification stat           |

### Search Components

| Icon      | Component(s)       | Visual Cue                        |
| --------- | ------------------ | --------------------------------- |
| `Search`  | `SearchModal.tsx`  | Modal search input icon           |
| `Clock`   | `SearchModal.tsx`  | Recent searches history indicator |
| `Filter`  | `SearchModal.tsx`  | Advanced filter toggle            |
| `ArrowUpDown` | `search/page.tsx` | Sort toggle on search results page |

### Content Pages

| Icon        | Component(s)                         | Visual Cue                          |
| ----------- | ------------------------------------ | ----------------------------------- |
| `FileText`  | `legal/page.tsx`, `LegalPageLayout.tsx` | Legal document page icon         |
| `Calendar`  | `legal/page.tsx`, `LegalPageLayout.tsx` | Last-updated date on legal pages |
| `Clock`     | `LegalPageLayout.tsx`                | Reading time estimate               |
| `Search`    | `encyclopedia/page.tsx`              | Encyclopedia search filter input    |
| `ArrowLeft` | `encyclopedia/[slug]/page.tsx`       | Back navigation link                |
| `ChevronDown` | `FAQAccordion.tsx`                 | Accordion expand/collapse toggle    |

### Newsletter Components

| Icon          | Component(s)                                           | Visual Cue                    |
| ------------- | ------------------------------------------------------ | ----------------------------- |
| `Mail`        | `NewsletterSignup.tsx`, `NewsletterFooter.tsx`, `unsubscribe/page.tsx` | Email input icon   |
| `CheckCircle` | `NewsletterSignup.tsx`, `NewsletterFooter.tsx`, `unsubscribe/page.tsx` | Success state icon |
| `AlertCircle` | `NewsletterSignup.tsx`, `NewsletterFooter.tsx`, `unsubscribe/page.tsx` | Error state icon   |
| `Loader`     | `NewsletterSignup.tsx`, `NewsletterFooter.tsx`, `unsubscribe/page.tsx` | Submitting spinner |

### Footer

| Icon        | Component(s)    | Visual Cue                           |
| ----------- | --------------- | ------------------------------------ |
| `Facebook`  | `Footer.tsx`    | Facebook social link                 |
| `Instagram` | `Footer.tsx`    | Instagram social link                |
| `Mail`      | `Footer.tsx`    | Email contact link in footer         |
| `Phone`     | `Footer.tsx`    | Phone contact link in footer         |
| `MapPin`    | `Footer.tsx`    | Physical address in footer           |
| `Send`      | `Footer.tsx`    | Newsletter submit button in footer   |

---

## Remaining Inline SVGs

After consolidation, only 3 inline SVGs remain in component files (outside `components/icons/`). All are data visualizations or highly specialized shapes that don't belong in an icon library.

| Shape              | File                          | viewBox       | Visual Cue                                    | Why Inline |
| ------------------ | ----------------------------- | ------------- | --------------------------------------------- | ---------- |
| COI Gauge          | `COIGauge.tsx`                | 0 0 120 120   | Circular progress arc showing inbreeding coefficient percentage. Two concentric `<circle>` elements with animated `strokeDashoffset`. | Dynamic data visualization |
| Pedigree Lines     | `PedigreeChart.tsx`           | Dynamic       | Cubic Bezier `<path>` elements connecting ancestor nodes in the pedigree tree. Coordinates calculated from layout. | Dynamic data visualization |
| Dog Silhouette     | `WatermarkedImage.tsx`        | 0 0 24 24     | Custom dog silhouette used as image placeholder fallback. | Highly specialized shape |

Additionally, `ContactSection.tsx` contains a CSS `backgroundImage` data-URI chevron (20x20, white, 60% opacity) for custom `<select>` dropdown styling. This is CSS-level and not a candidate for component extraction.

---

## Static SVG Files

Located in `public/`

| File                             | Dimensions    | Description                                                     | Status         |
| -------------------------------- | ------------- | --------------------------------------------------------------- | -------------- |
| `public/images/watermark.svg`    | 200x50        | Text-only "rhosyngsd.com" in white Georgia serif at 18px. Overlaid on dog photos via `WatermarkedImage.tsx`. | **Active**     |
| `public/file.svg`                | 0 0 16 16     | Document icon with folded corner and three text lines. Gray (#666). | Unused starter |
| `public/vercel.svg`              | 0 0 1155 1000 | Vercel triangle logo, white fill.                                | Unused starter |
| `public/next.svg`                | 0 0 394 80    | "NEXT.JS" wordmark logo, black fill.                             | Unused starter |
| `public/window.svg`              | 0 0 16 16     | Browser window icon with traffic light dots. Gray (#666).        | Unused starter |
| `public/globe.svg`               | 0 0 16 16     | Globe with latitude/longitude lines. Gray (#666).                | Unused starter |

> Files marked "Unused starter" are default `create-next-app` assets with no references in site code. Safe to delete.

---

## Base64 / Data-URI SVGs

Tiny SVGs encoded inline as blur placeholders or CSS background images.

| Description          | File                            | Encoded Size | Visual                                          |
| -------------------- | ------------------------------- | ------------ | ----------------------------------------------- |
| Gray blur placeholder   | `OptimizedImage.tsx`         | 10x10 rect   | `#e5e7eb` gray rectangle for `blurDataURL`      |
| Cream blur placeholder  | `DogCardSlideshow.tsx`       | 400x300 rect | `#F5F0EB` cream rectangle for dog photo loading |
| Cream blur placeholder  | `WatermarkedImage.tsx`       | 400x300 rect | `#F5F0EB` cream rectangle for watermarked images|
| Select dropdown arrow   | `ContactSection.tsx` (CSS)   | 20x20 chevron| White downward chevron at 60% opacity in `backgroundImage` for `<select>` |

---

## Icon Sizing Guide

Recommended Tailwind size classes:

| Context            | Class                      | Size    |
| ------------------ | -------------------------- | ------- |
| Inline with text   | `w-4 h-4`                  | 16px    |
| Small buttons      | `w-5 h-5`                  | 20px    |
| Standard buttons   | `w-6 h-6`                  | 24px    |
| Feature cards      | `w-8 h-8`                  | 32px    |
| Section headers    | `w-10 h-10`                | 40px    |
| Hero/Large display | `w-12 h-12` to `w-16 h-16` | 48-64px |
| Logo (header)      | `w-10 h-10`                | 40px    |
| Logo (footer)      | `w-12 h-12`                | 48px    |

---

## Color Reference

Icons inherit color from text classes. Common color pairings:

| Color      | Tailwind Class      | CSS Variable     | Usage                       |
| ---------- | ------------------- | ---------------- | --------------------------- |
| Rhosyn Red | `text-rhosyn-red`   | `--rhosyn-red`   | Primary brand, CTAs         |
| Gold       | `text-gold`         | `--gold`         | Awards, excellence, premium |
| GSD Tan    | `text-gsd-tan`      | `--gsd-tan`      | Secondary accents           |
| White      | `text-white`        | -                | On dark backgrounds         |
| Muted      | `text-text-muted`   | `--text-muted`   | Subtle icons                |
| Green      | `text-green-health` | `--green-health` | Health-related icons        |

---

## Adding New Icons

**Prefer Lucide first** — check [lucide.dev/icons](https://lucide.dev/icons) before creating a custom icon. Only create custom SVGs for brand-specific or domain-specific visuals (GSD silhouettes, hip joints, rosettes, etc.).

### Custom Icon

1. Identify the appropriate category file in `components/icons/`
2. Add the component following this pattern:

```tsx
export function NewIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 WIDTH HEIGHT" aria-hidden="true" {...props}>
      {/* SVG paths using fill="currentColor" or stroke="currentColor" */}
    </svg>
  );
}
```

3. Export from `components/icons/index.ts`
4. Update this documentation

### Lucide Icon

```tsx
import { IconName } from "lucide-react";

<IconName className="h-5 w-5" />
```

No registration needed — just import and use.

### Avoid Inline SVGs

All generic inline SVGs have been consolidated into Lucide imports. The only remaining inline SVGs are data visualizations (`COIGauge`, `PedigreeChart`) and one specialized placeholder (`WatermarkedImage`).

Before adding a new inline `<svg>` to a component, check:
1. Does Lucide have this icon? ([lucide.dev/icons](https://lucide.dev/icons))
2. Does `components/icons/` already have a custom version?
3. If neither, add to the appropriate file in `components/icons/` for reuse.
