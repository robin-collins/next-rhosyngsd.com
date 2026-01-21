# Icon Reference

This document catalogs all custom SVG icons available in the Rhosyn German Shepherds website.

## Usage

Import icons from the central barrel file:

```tsx
import { RosePawIcon, TrophyIcon, PawIcon } from "@/components/icons";

// Use with Tailwind classes for sizing and color
<RosePawIcon className="w-8 h-8 text-rhosyn-red" />
<TrophyIcon className="w-6 h-6 text-gold" />
```

All icons:

- Accept standard SVG props (`className`, `style`, etc.)
- Use `currentColor` for fill/stroke (inherit from `text-*` classes)
- Include `aria-hidden="true"` by default

---

## Brand Icons

Located in `components/icons/BrandIcons.tsx`

| Icon           | Component           | ViewBox     | Description                                                 |
| -------------- | ------------------- | ----------- | ----------------------------------------------------------- |
| Rose           | `RoseIcon`          | 0 0 100 100 | Stylized rose flower representing "Rhosyn" (Welsh for rose) |
| Rose + Paw     | `RosePawIcon`       | 0 0 100 100 | Rose bloom with paw print below - primary brand logo        |
| GSD Silhouette | `GsdSilhouetteIcon` | 0 0 100 80  | Full body German Shepherd silhouette in show stance         |
| GSD Head       | `GsdHeadIcon`       | 0 0 80 80   | German Shepherd head portrait with alert ears               |
| Paw Print      | `PawIcon`           | 0 0 50 50   | Classic dog paw print with four toes and main pad           |

### Intended Usage

- **RosePawIcon**: Header logo, favicon, brand marks
- **RoseIcon**: Decorative accents, watermarks
- **GsdSilhouetteIcon**: Dog profile placeholders, section dividers
- **GsdHeadIcon**: Avatar placeholders, founder info
- **PawIcon**: Decorative bullets, social proof, paw trail effects

---

## Award Icons

Located in `components/icons/AwardIcons.tsx`

| Icon        | Component         | ViewBox   | Description                                    |
| ----------- | ----------------- | --------- | ---------------------------------------------- |
| Rosette     | `RosetteIcon`     | 0 0 60 80 | Championship rosette ribbon with "1" in center |
| Medal       | `MedalIcon`       | 0 0 50 70 | Hanging medal on ribbon                        |
| Trophy      | `TrophyIcon`      | 0 0 60 70 | Classic trophy cup with handles and base       |
| Star        | `StarIcon`        | 0 0 50 50 | Five-pointed star                              |
| Certificate | `CertificateIcon` | 0 0 60 50 | Document with seal/stamp in corner             |

### Intended Usage

- **RosetteIcon**: National/Main Breed Show wins, first place achievements
- **MedalIcon**: Championship titles, show placements
- **TrophyIcon**: National Class Winners count in achievements section
- **StarIcon**: Ratings, featured items, excellence indicators
- **CertificateIcon**: GSDC certification counts, breed survey badges

---

## Health Icons

Located in `components/icons/HealthIcons.tsx`

| Icon         | Component         | ViewBox   | Description                                         |
| ------------ | ----------------- | --------- | --------------------------------------------------- |
| Hip          | `HipIcon`         | 0 0 60 50 | Hip joint X-ray style illustration (for hip scores) |
| DNA          | `DnaIcon`         | 0 0 40 60 | Double helix DNA strand (for genetic testing)       |
| Shield Check | `ShieldCheckIcon` | 0 0 50 60 | Shield with checkmark (health guarantee)            |
| Heart Paw    | `HeartPawIcon`    | 0 0 60 55 | Heart shape with paw print inside                   |

### Intended Usage

- **HipIcon**: Hip dysplasia scores (HD-A, HD-B ratings)
- **DnaIcon**: Genetic testing results, DNA profiling
- **ShieldCheckIcon**: Health guarantees, breed survey certification, verified status
- **HeartPawIcon**: Care/welfare sections, testimonials, emotional content

---

## UI Icons

Located in `components/icons/UIIcons.tsx`

| Icon          | Component          | ViewBox   | Description                                |
| ------------- | ------------------ | --------- | ------------------------------------------ |
| Phone         | `PhoneIcon`        | 0 0 50 50 | Telephone handset                          |
| Email         | `EmailIcon`        | 0 0 60 45 | Envelope with fold line                    |
| Location      | `LocationIcon`     | 0 0 40 55 | Map pin/marker                             |
| Calendar      | `CalendarIcon`     | 0 0 50 50 | Calendar with date grid                    |
| Quote         | `QuoteIcon`        | 0 0 50 40 | Double quotation marks                     |
| User          | `UserIcon`         | 0 0 50 50 | Person silhouette (head and shoulders)     |
| Close         | `CloseIcon`        | 0 0 40 40 | X mark for closing/dismissing              |
| Arrow Right   | `ArrowRightIcon`   | 0 0 40 40 | Chevron pointing right                     |
| External Link | `ExternalLinkIcon` | 0 0 40 40 | Arrow pointing out of box (external links) |

### Intended Usage

- **PhoneIcon**: Contact section, call-to-action buttons
- **EmailIcon**: Email links, contact forms, newsletter signup
- **LocationIcon**: Address display, kennel location
- **CalendarIcon**: Years of excellence stat, event dates, whelping dates
- **QuoteIcon**: Testimonial sections, blockquotes
- **UserIcon**: User avatars, testimonial author placeholders
- **CloseIcon**: Modal close buttons, mobile menu dismiss
- **ArrowRightIcon**: "Learn more" links, navigation hints, carousels
- **ExternalLinkIcon**: External website links, social media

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
