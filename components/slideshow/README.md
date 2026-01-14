# Slideshow Component

Full-width hero slideshow component for the Rhosyn German Shepherds website.

## Features

- Full-width responsive hero slideshow
- Auto-advancement with configurable interval (default 5s)
- Manual navigation with prev/next arrows
- Dot indicators for slide selection
- Smooth CSS transitions
- Pause on hover
- Touch/swipe support for mobile devices
- Keyboard navigation (arrow keys)
- Ken Burns effect (subtle zoom/pan animation on images)
- Dark overlay with gradient patterns
- Gold shimmer effect on headlines
- Scroll indicator at bottom
- Fully accessible with ARIA labels

## Usage

```tsx
import { Slideshow } from '@/components/slideshow';

const slides = [
  {
    id: '1',
    imageUrl: '/images/hero-1.jpg',
    alt: 'Majestic German Shepherd in show stance',
    title: 'Breeding Excellence',
    subtitle: 'For Over 50 Years',
    cta: {
      label: 'Inquire About Puppies',
      href: '/contact',
    },
  },
  {
    id: '2',
    imageUrl: '/images/hero-2.jpg',
    alt: 'Champion German Shepherd with handler',
    title: 'Championship Bloodlines',
    subtitle: 'Exceptional Quality & Soundness',
    cta: {
      label: 'View Our Dogs',
      href: '/dogs',
    },
  },
];

export default function HomePage() {
  return (
    <Slideshow
      slides={slides}
      autoAdvance={true}
      interval={5000}
      showIndicators={true}
      showArrows={true}
      showScrollIndicator={true}
    />
  );
}
```

## Props

### Slide Interface

```typescript
interface Slide {
  id: string;              // Unique identifier for the slide
  imageUrl: string;        // URL or path to the image
  alt: string;             // Alt text for accessibility
  title?: string;          // Main headline (optional)
  subtitle?: string;       // Subheading (optional)
  cta?: {                  // Call-to-action button (optional)
    label: string;         // Button text
    href: string;          // Button link
  };
}
```

### SlideshowProps

```typescript
interface SlideshowProps {
  slides: Slide[];              // Array of slides to display
  autoAdvance?: boolean;        // Enable auto-advancement (default: true)
  interval?: number;            // Time between slides in ms (default: 5000)
  showIndicators?: boolean;     // Show dot indicators (default: true)
  showArrows?: boolean;         // Show prev/next arrows (default: true)
  showScrollIndicator?: boolean; // Show scroll indicator (default: true)
}
```

## Components

### Slideshow.tsx

Main slideshow container that handles:
- Slide state management
- Auto-advancement timer
- Touch/swipe gestures
- Keyboard navigation
- Pause on hover

### SlideImage.tsx

Image component that provides:
- Next.js Image optimization
- Loading state with placeholder
- Ken Burns effect animation
- Dark overlay gradient
- Pattern overlay

### SlideContent.tsx

Content overlay component that displays:
- Animated title with gold shimmer effect
- Subtitle in display font
- CTA button with hover effects
- Staggered entrance animations

## Styling

The component follows the design system defined in `STYLE_GUIDE.md`:

- **Colors**: Uses CSS variables from `globals.css`
- **Typography**: Cormorant Garamond for display text, Montserrat for body
- **Animations**: Smooth transitions with elegant easing
- **Responsive**: Mobile-first design with breakpoints at 768px, 1024px, 1200px

## Accessibility

- ARIA labels and roles for screen readers
- Keyboard navigation support
- Focus indicators on interactive elements
- Pause indicator for screen reader users
- Semantic HTML structure

## Performance

- Uses Next.js Image component for optimization
- Lazy loading for non-priority slides
- CSS animations over JavaScript
- Efficient state management with React hooks

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile browsers (iOS Safari, Chrome Mobile)
- Touch/gesture support
- Fallback for browsers without CSS animation support
