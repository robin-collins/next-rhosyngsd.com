# Layout Components

Responsive header and footer components for rhosyngsd.com following the STYLE_GUIDE.md design system.

## Components

### Header.tsx

Fixed/sticky navigation header with responsive mobile menu.

**Features:**

- Fixed positioning at top of viewport
- Scroll detection with shadow effect
- Rhosyn logo with branding
- Desktop horizontal navigation (hidden on mobile)
- Mobile hamburger menu button
- Smooth transitions and animations

**Usage:**

```tsx
import { Header } from "@/components/layout";

export default function Layout({ children }) {
  return (
    <>
      <Header />
      <main>{children}</main>
    </>
  );
}
```

**Breakpoints:**

- Mobile: < 1024px (shows hamburger menu)
- Desktop: >= 1024px (shows full navigation)

---

### Footer.tsx

Dark-themed footer with multi-column layout.

**Features:**

- Dark background (gsd-charcoal) with radial gradient pattern
- Three-column layout on desktop, stacked on mobile
- Column 1: Brand logo, tagline, social media links
- Column 2: Quick navigation links
- Column 3: Contact info and newsletter signup
- Bottom bar with copyright and legal links
- Newsletter form with validation

**Usage:**

```tsx
import { Footer } from "@/components/layout";

export default function Layout({ children }) {
  return (
    <>
      <main>{children}</main>
      <Footer />
    </>
  );
}
```

**Breakpoints:**

- Mobile: < 768px (single column)
- Tablet: 768px - 1024px (two columns)
- Desktop: >= 1024px (three columns)

---

### MobileNav.tsx

Slide-in mobile navigation panel.

**Features:**

- Slides in from right side
- Full-height overlay with backdrop
- Display font for navigation links
- Close button and overlay dismiss
- Keyboard support (ESC to close)
- Body scroll lock when open
- Staggered fade-in animations

**Usage:**
This component is automatically used by Header.tsx and shouldn't be used directly.

**Props:**

```ts
interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  navLinks: Array<{ href: string; label: string }>;
}
```

---

## Installation Required

Before using these components, install the required dependency:

```bash
pnpm install
```

This will install `lucide-react` which has been added to package.json for icon support.

---

## Design Tokens

All components use design tokens from:

- `tailwind.config.ts` - Tailwind theme extensions
- `app/globals.css` - CSS custom properties
- `STYLE_GUIDE.md` - Complete design system

**Key Colors:**

- `rhosyn-red` (#B22234) - Primary brand color
- `gold` (#D4AF37) - Accent color
- `gsd-charcoal` (#1a1a1a) - Dark backgrounds
- `text-on-dark` (#F5F0EB) - Text on dark backgrounds

**Fonts:**

- Display: Cormorant Garamond (headings, logo)
- Body: Montserrat (navigation, body text)

---

## Testing

A test page has been created at `/test-layout` to preview the components:

```bash
pnpm dev
# Visit http://localhost:3000/test-layout
```

The test page includes:

- Header with sticky behavior
- Scroll test content to verify header shadow
- Footer at bottom
- Mobile menu testing (resize browser to < 1024px)

---

## Customization

### Updating Navigation Links

Edit the `navLinks` array in `Header.tsx`:

```tsx
const navLinks = [
  { href: "/", label: "Home" },
  { href: "/dogs", label: "Our Dogs" },
  { href: "/pedigree", label: "Pedigree" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];
```

### Updating Footer Links

Edit the `quickLinks` array in `Footer.tsx`:

```tsx
const quickLinks = [
  { href: "/dogs", label: "Our Dogs" },
  { href: "/pedigree", label: "Pedigree Database" },
  // ... more links
];
```

### Updating Social Media

Edit the `socialLinks` array in `Footer.tsx`:

```tsx
const socialLinks = [
  { href: "https://facebook.com/rhosyngsd", icon: Facebook, label: "Facebook" },
  {
    href: "https://instagram.com/rhosyngsd",
    icon: Instagram,
    label: "Instagram",
  },
];
```

### Newsletter Form

The newsletter form in Footer.tsx currently has a mock implementation. To connect it to a real API:

1. Create an API route at `app/api/newsletter/route.ts`
2. Update the `handleNewsletterSubmit` function in `Footer.tsx`
3. Connect to your email service provider (Mailchimp, SendGrid, etc.)

---

## Accessibility

All components follow accessibility best practices:

- Semantic HTML elements
- ARIA labels for icon-only buttons
- Keyboard navigation support
- Focus management (mobile menu)
- Color contrast ratios per WCAG AA

---

## Browser Support

These components are compatible with:

- Chrome/Edge (last 2 versions)
- Firefox (last 2 versions)
- Safari (last 2 versions)
- Mobile browsers (iOS Safari, Chrome Mobile)

---

## Next Steps

1. Run `pnpm install` to install lucide-react
2. Test the components at `/test-layout`
3. Integrate Header and Footer into your root layout
4. Customize navigation links and social media URLs
5. Implement newsletter API endpoint
6. Add actual contact information in Footer

---

## File Structure

```
components/
└── layout/
    ├── Header.tsx       # Main header component
    ├── Footer.tsx       # Main footer component
    ├── MobileNav.tsx    # Mobile navigation panel
    ├── index.ts         # Barrel exports
    └── README.md        # This file
```
