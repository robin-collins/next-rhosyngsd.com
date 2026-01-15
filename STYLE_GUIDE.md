# Rhosyn German Shepherds - Style Guide

This document defines the visual design system for the Next.js implementation of rhosyngsd.com, based on the approved landing page mockup.

---

## Table of Contents

1. [Color Palette](#color-palette)
2. [Typography](#typography)
3. [Spacing System](#spacing-system)
4. [Shadows](#shadows)
5. [Animations & Transitions](#animations--transitions)
6. [Components](#components)
7. [Layout Patterns](#layout-patterns)
8. [Responsive Breakpoints](#responsive-breakpoints)
9. [Dark Sections](#dark-sections)

---

## Color Palette

### Primary Colors - Rhosyn Red (Welsh Rose Heritage)

| Token              | Hex       | Usage                                        |
| ------------------ | --------- | -------------------------------------------- |
| `--rhosyn-red`     | `#B22234` | Primary brand color, buttons, links, accents |
| `--rhosyn-crimson` | `#8B0000` | Hover states, deeper accents                 |
| `--rhosyn-rose`    | `#DC143C` | Decorative accents                           |
| `--rhosyn-light`   | `#E8505B` | Accent text, highlighted elements            |

### Secondary Colors - GSD Black & Tan

| Token            | Hex       | Usage                                                  |
| ---------------- | --------- | ------------------------------------------------------ |
| `--gsd-black`    | `#0d0d0d` | Footer background, deepest dark                        |
| `--gsd-charcoal` | `#1a1a1a` | Dark section backgrounds (hero, achievements, contact) |
| `--gsd-tan`      | `#C4A35A` | Accent for hero subtitle                               |
| `--gsd-mahogany` | `#8B4513` | Warm accent                                            |
| `--gsd-copper`   | `#B87333` | Warm metallic accent                                   |

### Accent Colors - Championship Gold

| Token          | Hex       | Usage                                                    |
| -------------- | --------- | -------------------------------------------------------- |
| `--gold`       | `#D4AF37` | Achievement highlights, premium badges, timeline markers |
| `--gold-light` | `#E5C158` | Shimmer animation highlight                              |
| `--gold-dark`  | `#B8960C` | Gold gradient endpoint                                   |

### Functional Colors

| Token            | Hex       | Usage                             |
| ---------------- | --------- | --------------------------------- |
| `--green-health` | `#228B22` | Health certifications, checkmarks |
| `--green-light`  | `#2E8B57` | Secondary health indicator        |

### Neutral Colors - Warm Tones

| Token           | Hex       | Usage                                       |
| --------------- | --------- | ------------------------------------------- |
| `--cream`       | `#FDF5E6` | Primary light background (heritage section) |
| `--cream-light` | `#FFFAF0` | Body background, dogs section               |
| `--rose-tint`   | `#FFF5F5` | Soft pink tint for tags, badges             |
| `--warm-white`  | `#FEFEFE` | Pure background areas                       |
| `--soft-gray`   | `#F5F0EB` | Muted backgrounds, detail pills             |

### Text Colors

| Token              | Hex       | Usage                    |
| ------------------ | --------- | ------------------------ |
| `--text-primary`   | `#1a1a1a` | Main body text, headings |
| `--text-secondary` | `#4a4a4a` | Paragraphs, descriptions |
| `--text-muted`     | `#6a6a6a` | Labels, captions         |
| `--text-light`     | `#888888` | Placeholder text         |
| `--text-on-dark`   | `#F5F0EB` | Text on dark backgrounds |

---

## Typography

### Font Families

```css
--font-display: "Cormorant Garamond", Georgia, serif;
--font-body: "Montserrat", -apple-system, BlinkMacSystemFont, sans-serif;
```

**Google Fonts Import:**

```html
<link
  href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Montserrat:wght@300;400;500;600;700&display=swap"
  rel="stylesheet"
/>
```

### Heading Scale

| Element | Size                          | Weight | Font    | Letter Spacing |
| ------- | ----------------------------- | ------ | ------- | -------------- |
| H1      | `clamp(2.5rem, 6vw, 5rem)`    | 600    | Display | `-0.02em`      |
| H2      | `clamp(2rem, 4vw, 3.5rem)`    | 600    | Display | `-0.01em`      |
| H3      | `clamp(1.5rem, 3vw, 2rem)`    | 600    | Display | `0`            |
| H4      | `clamp(1.25rem, 2vw, 1.5rem)` | 600    | Display | `0`            |

### Body Text

- Base font size: `16px`
- Line height: `1.7`
- Paragraph text: `--font-body`, weight 400

### Section Labels

```css
.section-label {
  font-family: var(--font-body);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--rhosyn-red);
}
```

Includes decorative line before text (2rem width, 1px height).

---

## Spacing System

| Token         | Value           | Usage                        |
| ------------- | --------------- | ---------------------------- |
| `--space-xs`  | `0.25rem` (4px) | Tight gaps, tag padding      |
| `--space-sm`  | `0.5rem` (8px)  | Small gaps, badge padding    |
| `--space-md`  | `1rem` (16px)   | Standard gaps, form fields   |
| `--space-lg`  | `2rem` (32px)   | Section internal spacing     |
| `--space-xl`  | `3rem` (48px)   | Major element separation     |
| `--space-2xl` | `5rem` (80px)   | Section header margins       |
| `--space-3xl` | `8rem` (128px)  | Section padding (top/bottom) |

---

## Shadows

| Token           | Value                                | Usage                         |
| --------------- | ------------------------------------ | ----------------------------- |
| `--shadow-sm`   | `0 1px 3px rgba(0,0,0,0.08)`         | Subtle lift (header scrolled) |
| `--shadow-md`   | `0 4px 12px rgba(0,0,0,0.1)`         | Cards, buttons                |
| `--shadow-lg`   | `0 10px 40px rgba(0,0,0,0.12)`       | Hover states                  |
| `--shadow-xl`   | `0 20px 60px rgba(0,0,0,0.15)`       | Elevated modals, mobile nav   |
| `--shadow-gold` | `0 4px 20px rgba(212, 175, 55, 0.3)` | Gold buttons                  |

---

## Animations & Transitions

### Timing Functions

```css
--ease-smooth: cubic-bezier(0.4, 0, 0.2, 1); /* Standard transitions */
--ease-bounce: cubic-bezier(0.68, -0.55, 0.265, 1.55); /* Playful bounce */
--ease-elegant: cubic-bezier(0.23, 1, 0.32, 1); /* Smooth fade-ins */
```

### Scroll-Triggered Animations

**Fade In (Up):**

```css
.fade-in {
  opacity: 0;
  transform: translateY(30px);
  transition:
    opacity 0.8s var(--ease-elegant),
    transform 0.8s var(--ease-elegant);
}
.fade-in.visible {
  opacity: 1;
  transform: translateY(0);
}
```

**Fade In Left/Right:**

```css
.fade-in-left {
  opacity: 0;
  transform: translateX(-40px);
}
.fade-in-right {
  opacity: 0;
  transform: translateX(40px);
}
```

### Hero Animations

| Animation       | Duration | Delay              | Effect                     |
| --------------- | -------- | ------------------ | -------------------------- |
| `heroImageFade` | 1.5s     | 0.3s               | Image fades to 70% opacity |
| `patternFade`   | 2s       | 0.5s               | Gradient patterns appear   |
| `fadeUp`        | 0.8-1s   | 0.8-2s (staggered) | Content slides up          |

### Gold Shimmer Effect

```css
.gold-shimmer {
  background: linear-gradient(
    90deg,
    var(--gold) 0%,
    var(--gold-light) 50%,
    var(--gold) 100%
  );
  background-size: 200% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: shimmer 3s linear infinite;
}
```

### Scroll Indicator Pulse

```css
@keyframes scrollPulse {
  0%,
  100% {
    transform: scaleY(1);
    opacity: 0.5;
  }
  50% {
    transform: scaleY(0.7);
    opacity: 1;
  }
}
```

---

## Components

### Buttons

**Primary Button:**

```css
.btn--primary {
  display: inline-flex;
  align-items: center;
  gap: var(--space-sm);
  padding: 1rem 2rem;
  font-size: 0.875rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  background: var(--rhosyn-red);
  color: white;
  border-radius: 2px;
  box-shadow: var(--shadow-md);
  transition: all 0.3s var(--ease-smooth);
}
.btn--primary:hover {
  background: var(--rhosyn-crimson);
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}
```

**Secondary Button (Outlined):**

```css
.btn--secondary {
  background: transparent;
  color: var(--text-primary);
  border: 2px solid var(--text-primary);
}
```

**Gold Button:**

```css
.btn--gold {
  background: linear-gradient(135deg, var(--gold) 0%, var(--gold-dark) 100%);
  color: var(--gsd-black);
  box-shadow: var(--shadow-gold);
}
```

**Ghost Button (For Dark Backgrounds):**

```css
.btn--ghost {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
  backdrop-filter: blur(10px);
}
```

### Cards

**Dog Card:**

- White background
- Border radius: `4px`
- Shadow: `--shadow-md` (hover: `--shadow-xl`)
- Image: `350px` height, `object-fit: cover`
- Hover: `translateY(-8px)`, image scales to 1.05
- Badge: Gold background, positioned top-left

**Achievement Card:**

- Semi-transparent dark background: `rgba(255,255,255,0.03)`
- Border: `1px solid rgba(255,255,255,0.08)`
- Hover: Border turns gold `rgba(212, 175, 55, 0.3)`
- Numbers: Display font, gold suffix color

**Testimonial Card:**

- White background
- Quote icon positioned top-right, `--rhosyn-light` at 20% opacity
- Text: Display font, italic, `clamp(1.1rem, 2vw, 1.4rem)`

### Timeline Component

```css
.timeline {
  border-radius: 1rem;
  background: rgba(26, 26, 26, 0.95);
  color: #f6f2ea;
  padding: 1.5rem;
  box-shadow: 0 22px 55px rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(212, 175, 55, 0.4);
}
```

- Decorative "R" watermark: `8rem`, `rgba(255,255,255,0.02)`
- Items: Left border `1px solid rgba(212,175,55,0.35)`
- Markers: Gold circles with `0.2` opacity glow ring
- Year labels: `0.65rem`, uppercase, `0.18em` letter-spacing

### Tags & Badges

**Tag (Light):**

```css
.tag {
  font-size: 0.7rem;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  background: var(--rose-tint);
  color: var(--rhosyn-red);
  border: 1px solid rgba(178, 34, 52, 0.18);
}
```

**Health Tag:**

```css
.tag--health {
  background: rgba(34, 139, 34, 0.08);
  color: var(--green-health);
  border-color: rgba(34, 139, 34, 0.2);
}
```

### Form Elements

- Input padding: `var(--space-md)`
- Background: `rgba(255,255,255,0.05)` (on dark)
- Border: `1px solid rgba(255,255,255,0.1)`
- Focus: Border color changes to `--rhosyn-red`
- Placeholder: `rgba(255,255,255,0.3)`

---

## Layout Patterns

### Container

```css
.container {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 var(--space-lg);
}
.container--narrow {
  max-width: 900px;
}
```

### Section Padding

All major sections use `padding: var(--space-3xl) 0` (128px vertical).

### Grid Patterns

**2-Column (Heritage, Contact):**

```css
grid-template-columns: 1fr 1fr;
gap: var(--space-2xl);
```

**3-Column (Heritage with Timeline):**

```css
@media (min-width: 1200px) {
  grid-template-columns: 1fr 1.2fr 0.8fr;
}
```

**5-Column (Achievements on Desktop):**

```css
@media (min-width: 1200px) {
  grid-template-columns: repeat(5, 1fr);
}
```

**Gallery (4-Column with Featured):**

- First item spans 2 columns and 2 rows
- Square aspect ratio (`aspect-ratio: 1`)

---

## Responsive Breakpoints

| Breakpoint | Width   | Usage                                    |
| ---------- | ------- | ---------------------------------------- |
| Mobile     | < 768px | Single column layouts                    |
| Tablet     | 768px   | 2-3 column grids                         |
| Desktop    | 1024px  | Full navigation, 2-column sections       |
| Large      | 1200px  | 3-column heritage, 5-column achievements |

### Mobile Navigation

- Slide-in from right: `max-width: 400px`
- Overlay: `rgba(0,0,0,0.5)`
- Links: Display font, `1.5rem`

---

## Dark Sections

Used for: Hero, Achievements, Gallery, Contact, Footer

### Background Pattern

```css
background:
  radial-gradient(
    circle at 10% 20%,
    rgba(178, 34, 52, 0.15) 0%,
    transparent 40%
  ),
  radial-gradient(
    circle at 90% 80%,
    rgba(212, 175, 55, 0.1) 0%,
    transparent 40%
  );
```

### Text Colors on Dark

- Headings: `white`
- Body text: `rgba(255,255,255,0.7)`
- Muted: `rgba(255,255,255,0.5)`
- Section labels: `--gold`
- Links: `--rhosyn-light`, hover: `--gold`

---

## Implementation Notes

### Next.js Considerations

1. **CSS Variables**: Define in `globals.css` or use Tailwind CSS config
2. **Fonts**: Use `next/font` for optimized loading:
   ```tsx
   import { Cormorant_Garamond, Montserrat } from "next/font/google";
   ```
3. **Animations**: Use Framer Motion or CSS-in-JS for scroll-triggered animations
4. **Images**: Use `next/image` with proper aspect ratios defined

### Tailwind CSS v4 Integration

Map CSS variables to Tailwind theme:

```js
// tailwind.config.js
theme: {
  extend: {
    colors: {
      rhosyn: {
        red: '#B22234',
        crimson: '#8B0000',
        rose: '#DC143C',
        light: '#E8505B',
      },
      gsd: {
        black: '#0d0d0d',
        charcoal: '#1a1a1a',
        tan: '#C4A35A',
      },
      gold: {
        DEFAULT: '#D4AF37',
        light: '#E5C158',
        dark: '#B8960C',
      },
    },
    fontFamily: {
      display: ['Cormorant Garamond', 'Georgia', 'serif'],
      body: ['Montserrat', 'system-ui', 'sans-serif'],
    },
  }
}
```

---

## Reference Files

- **Landing Page Mockup**: `ui-mockup/landing_page.html`
- **Timeline Mockup**: `ui-mockup/time_line.html`
- **Design Tokens Source**: Lines 54-113 in `landing_page.html`
