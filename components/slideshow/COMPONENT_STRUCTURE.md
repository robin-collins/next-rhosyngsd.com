# Slideshow Component Structure

## Component Hierarchy

```
Slideshow (Main Container)
│
├── SlideImage (for each slide)
│   ├── Next.js Image Component
│   ├── Dark Overlay Gradient
│   └── Pattern Overlay
│
├── SlideContent (overlay)
│   ├── Title (with gold shimmer)
│   ├── Subtitle
│   └── CTA Button (optional)
│
├── Navigation Arrows (prev/next)
│   ├── Previous Button
│   └── Next Button
│
├── Dot Indicators
│   └── Dot Buttons (one per slide)
│
├── Scroll Indicator
│   ├── Text Label
│   └── Animated Line
│
└── Pause Indicator (when paused)
```

## File Structure

```
components/slideshow/
│
├── Slideshow.tsx           # Main orchestrator component
│   ├── Manages state (currentIndex, isPaused, direction)
│   ├── Handles auto-advance timer
│   ├── Touch/swipe gesture handling
│   ├── Keyboard navigation
│   └── Renders child components
│
├── SlideImage.tsx          # Image display component
│   ├── Next.js Image wrapper
│   ├── Loading state
│   ├── Ken Burns animation
│   ├── Overlay gradients
│   └── Pattern effects
│
├── SlideContent.tsx        # Content overlay component
│   ├── Animated title
│   ├── Subtitle text
│   ├── CTA button
│   └── Entrance animations
│
├── index.ts                # Export barrel
│   └── Exports all components and types
│
├── example.tsx             # Usage examples
│
├── README.md               # Main documentation
│
├── INTEGRATION_GUIDE.md    # Step-by-step integration
│
├── IMPLEMENTATION_SUMMARY.md # Technical details
│
├── COMPLETION_CHECKLIST.md # Implementation status
│
└── COMPONENT_STRUCTURE.md  # This file
```

## Data Flow

```
Parent Component (e.g., HomePage)
  │
  ├── Provides: slides[] array
  │   └── Each slide: { id, imageUrl, alt, title, subtitle, cta }
  │
  └── Provides: configuration props
      ├── autoAdvance: boolean
      ├── interval: number
      ├── showIndicators: boolean
      ├── showArrows: boolean
      └── showScrollIndicator: boolean

  ↓

Slideshow Component
  │
  ├── State Management
  │   ├── currentIndex (which slide is active)
  │   ├── isPaused (hover state)
  │   ├── direction (next/prev for animations)
  │   └── touch coordinates (for swipe detection)
  │
  ├── Side Effects
  │   ├── Auto-advance timer
  │   └── Keyboard event listeners
  │
  └── Renders
      ├── SlideImage (for each slide)
      ├── SlideContent (active slide only)
      ├── Navigation arrows
      ├── Dot indicators
      └── Scroll indicator
```

## State Management

### Component State

```typescript
// Slideshow.tsx internal state
const [currentIndex, setCurrentIndex] = useState(0);
// Tracks which slide is currently visible
// Range: 0 to slides.length - 1

const [isPaused, setIsPaused] = useState(false);
// True when user hovers over slideshow
// Pauses auto-advance timer

const [direction, setDirection] = useState<"next" | "prev">("next");
// Direction of transition (for future animation enhancements)

const touchStartX = useRef<number | null>(null);
const touchEndX = useRef<number | null>(null);
// Touch gesture tracking for swipe support

const timerRef = useRef<NodeJS.Timeout | null>(null);
// Reference to auto-advance interval timer
```

### Derived State

```typescript
const currentSlide = slides[currentIndex];
// Active slide object, passed to SlideContent
```

## Event Handling

### User Interactions

```
Mouse Events
├── onMouseEnter → setIsPaused(true)
└── onMouseLeave → setIsPaused(false)

Touch Events
├── onTouchStart → Record initial X position
├── onTouchMove → Record current X position
└── onTouchEnd → Calculate swipe direction, change slide

Keyboard Events
├── ArrowLeft → goToPrevious()
└── ArrowRight → goToNext()

Button Clicks
├── Previous Arrow → goToPrevious()
├── Next Arrow → goToNext()
└── Dot Indicator → goToSlide(index)
```

### Timer Events

```
Auto-Advance Timer
├── Runs every {interval}ms
├── Only when autoAdvance=true
├── Only when not paused
├── Only when slides.length > 1
└── Calls setCurrentIndex((prev) => (prev + 1) % slides.length)
```

## Props Interface

### Slide Interface

```typescript
interface Slide {
  id: string; // Unique identifier (required)
  imageUrl: string; // Image source path (required)
  alt: string; // Accessibility alt text (required)
  title?: string; // Main headline (optional)
  subtitle?: string; // Supporting text (optional)
  cta?: {
    // Call-to-action button (optional)
    label: string; // Button text
    href: string; // Button destination
  };
}
```

### Component Props

```typescript
interface SlideshowProps {
  slides: Slide[]; // Array of slides (required)
  autoAdvance?: boolean; // Enable auto-play (default: true)
  interval?: number; // Time between slides in ms (default: 5000)
  showIndicators?: boolean; // Show dot indicators (default: true)
  showArrows?: boolean; // Show navigation arrows (default: true)
  showScrollIndicator?: boolean; // Show scroll prompt (default: true)
}
```

## Styling Architecture

### CSS Class Organization

```
Tailwind Utility Classes
├── Layout (flex, grid, absolute, relative)
├── Spacing (padding, margin, gap)
├── Sizing (w-full, h-screen, min-h-screen)
├── Typography (font-display, text-h1, tracking-wider)
├── Colors (bg-gsd-charcoal, text-white, text-gold)
├── Effects (shadow-md, backdrop-blur-sm)
├── Transitions (transition-all, duration-300)
└── Responsive (md:, lg:, hover:)

CSS Variables (from globals.css)
├── Colors (--rhosyn-red, --gold, --gsd-charcoal)
├── Spacing (--space-lg, --space-xl)
├── Shadows (--shadow-md, --shadow-gold)
└── Timing (--ease-smooth, --ease-elegant)

Inline Styles (dynamic values)
├── Background gradients
├── Animation delays
└── Transform values
```

### Animation Layers

```
Layer 1: Image Animations
├── Opacity fade-in (1.5s)
├── Ken Burns zoom/pan (20s loop)
└── Pattern overlay fade (2s)

Layer 2: Content Animations
├── Title entrance (staggered, 500ms delay)
├── Subtitle entrance (staggered, 700ms delay)
├── CTA entrance (staggered, 900ms delay)
└── Gold shimmer effect (3s loop)

Layer 3: Navigation Animations
├── Button hover scale (300ms)
├── Arrow icon translate (300ms)
└── Dot indicator expand (300ms)

Layer 4: Transition Animations
├── Slide opacity transition (1000ms)
└── Content fade in/out (1000ms)
```

## Accessibility Features

### ARIA Attributes

```typescript
// Slideshow container
role="region"
aria-label="Image slideshow"
aria-roledescription="carousel"

// Individual slides
aria-hidden={index !== currentIndex}

// Navigation arrows
aria-label="Previous slide" / "Next slide"

// Dot indicators
role="tablist"
role="tab"
aria-selected={index === currentIndex}
aria-controls={`slide-${slide.id}`}

// Pause indicator
role="status"
aria-live="polite"
```

### Keyboard Navigation

```
Arrow Left  → Previous slide
Arrow Right → Next slide
Tab         → Focus navigation elements
Enter/Space → Activate focused button
```

### Screen Reader Announcements

```
"Image slideshow"
"Slide 1 of 3"
"Previous slide, button"
"Next slide, button"
"Paused"
```

## Performance Optimizations

### Image Loading Strategy

```
First Slide
├── priority={true}
├── Loads immediately
└── Prevents LCP issues

Other Slides
├── priority={false}
├── Lazy loaded
└── Loaded as needed
```

### Animation Performance

```
CSS Transforms (GPU accelerated)
├── translate()
├── scale()
└── opacity

Avoided Properties
├── left/top (causes reflow)
├── width/height (causes reflow)
└── JavaScript animations (less performant)
```

### Memory Management

```
useEffect Cleanup
├── Clear interval timers
├── Remove event listeners
└── Prevent memory leaks

Refs for Mutable Values
├── Timer reference
├── Touch coordinates
└── Avoid unnecessary re-renders
```

## Browser Support Matrix

| Feature          | Chrome | Firefox | Safari    | Edge | Mobile    |
| ---------------- | ------ | ------- | --------- | ---- | --------- |
| Basic slideshow  | ✓      | ✓       | ✓         | ✓    | ✓         |
| Auto-advance     | ✓      | ✓       | ✓         | ✓    | ✓         |
| Touch gestures   | ✓      | ✓       | ✓         | ✓    | ✓         |
| Ken Burns effect | ✓      | ✓       | ✓         | ✓    | ✓         |
| Gold shimmer     | ✓      | ✓       | ✓         | ✓    | ✓         |
| Backdrop blur    | ✓      | ✓       | ✓ 16+     | ✓    | ✓ iOS 15+ |
| Background clip  | ✓      | ✓       | ✓ -webkit | ✓    | ✓         |

## Extension Points

### Future Enhancements

1. **Custom Transitions**

   ```typescript
   interface SlideshowProps {
     transition?: "fade" | "slide" | "zoom" | "dissolve";
     transitionDuration?: number;
   }
   ```

2. **Video Support**

   ```typescript
   interface Slide {
     type: "image" | "video";
     videoUrl?: string;
     videoPoster?: string;
   }
   ```

3. **Progress Bar**

   ```tsx
   {
     showProgress && (
       <div className="progress-bar">
         <div style={{ width: `${progress}%` }} />
       </div>
     );
   }
   ```

4. **Thumbnail Navigation**

   ```tsx
   {
     showThumbnails && (
       <div className="thumbnails">
         {slides.map((slide, i) => (
           <button onClick={() => goToSlide(i)}>
             <Image src={slide.imageUrl} />
           </button>
         ))}
       </div>
     );
   }
   ```

5. **Lazy Loading Strategy**
   ```typescript
   interface SlideshowProps {
     loadStrategy?: "eager" | "lazy" | "preload-adjacent";
   }
   ```

## Dependencies

```json
{
  "next": "^16.1.1", // Image component, optimization
  "react": "^19.2.3", // Component framework
  "react-dom": "^19.2.3", // DOM rendering
  "tailwindcss": "^4", // Styling utilities
  "typescript": "^5" // Type safety
}
```

## Related Files

- `/home/tech/projects/rhosyngsd.com/STYLE_GUIDE.md` - Design system
- `/home/tech/projects/rhosyngsd.com/app/globals.css` - Global styles
- `/home/tech/projects/rhosyngsd.com/tailwind.config.ts` - Tailwind config
- `/home/tech/projects/rhosyngsd.com/ui-mockup/landing_page.html` - Design mockup

---

**Version**: 1.0.0
**Last Updated**: 2026-01-14
**Status**: Production Ready
