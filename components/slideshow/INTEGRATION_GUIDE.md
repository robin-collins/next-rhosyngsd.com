# Slideshow Integration Guide

Quick guide for integrating the slideshow component into the Rhosyn German Shepherds homepage.

## Step 1: Import the Component

In your home page component (`app/page.tsx`):

```tsx
import { Slideshow } from "@/components/slideshow";
```

## Step 2: Prepare Slide Data

Create an array of slides with your content:

```tsx
const heroSlides = [
  {
    id: "heritage",
    imageUrl: "/images/hero-heritage.jpg",
    alt: "Majestic German Shepherd in show stance at Rhosyn Kennels",
    title: "Breeding Excellence",
    subtitle:
      "One of Australia's most decorated German Shepherd kennels, renowned for soundness of character",
    cta: {
      label: "Inquire About Puppies",
      href: "/contact",
    },
  },
  {
    id: "champions",
    imageUrl: "/images/hero-champions.jpg",
    alt: "Champion German Shepherd with rosette and handler",
    title: "Championship Bloodlines",
    subtitle: "Over 50 years of breeding exceptional quality and temperament",
    cta: {
      label: "View Our Champions",
      href: "/dogs",
    },
  },
  {
    id: "family",
    imageUrl: "/images/hero-family.jpg",
    alt: "German Shepherd family with puppies in natural setting",
    title: "Family Companions",
    subtitle: "Raised with care in Willunga, South Australia since 1973",
    cta: {
      label: "Learn Our Story",
      href: "#heritage",
    },
  },
];
```

## Step 3: Add to Page Layout

Replace your current hero section with:

```tsx
export default function HomePage() {
  return (
    <main>
      {/* Hero Slideshow */}
      <Slideshow
        slides={heroSlides}
        autoAdvance={true}
        interval={6000}
        showIndicators={true}
        showArrows={true}
        showScrollIndicator={true}
      />

      {/* Rest of page content */}
      <section id="heritage" className="bg-cream py-3xl">
        {/* Heritage section content */}
      </section>

      {/* More sections... */}
    </main>
  );
}
```

## Step 4: Image Setup

### Option A: Using Static Images (Recommended for Launch)

1. Place images in `/public/images/` directory:

   ```
   /public/images/hero-heritage.jpg
   /public/images/hero-champions.jpg
   /public/images/hero-family.jpg
   ```

2. Update `imageUrl` paths:
   ```tsx
   imageUrl: "/images/hero-heritage.jpg";
   ```

### Option B: Using External URLs (Temporary for Development)

```tsx
imageUrl: "https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?w=1920&q=80";
```

### Image Requirements

- **Format**: JPG or WebP
- **Dimensions**: Minimum 1920x1080px (16:9 aspect ratio)
- **File size**: Optimize to <500KB per image
- **Quality**: High quality, well-lit, professional photos
- **Subject**: German Shepherds in natural or show settings
- **Composition**: Leave space in left/center for text overlay

## Step 5: Content Guidelines

### Title Text

- Keep it short: 2-5 words
- Use action words: "Breeding", "Champion", "Excellence"
- Highlight unique value proposition

### Subtitle Text

- 1-2 sentences maximum
- Focus on benefits or credentials
- Maintain warm, professional tone

### CTA Button

- Action-oriented labels: "Inquire", "View", "Learn", "Discover"
- Link to relevant pages or sections
- Test all links before deployment

## Step 6: Customize Behavior (Optional)

### Slower Rotation

```tsx
interval={8000}  // 8 seconds per slide
```

### No Auto-Advance

```tsx
autoAdvance={false}
```

### Hide Controls

```tsx
showIndicators={false}
showArrows={false}
```

### Single Static Hero

```tsx
slides={[singleSlide]}
autoAdvance={false}
showIndicators={false}
showArrows={false}
```

## Step 7: Test Across Devices

### Desktop Testing

- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

### Mobile Testing

- [ ] iPhone Safari
- [ ] Android Chrome
- [ ] Tablet (iPad/Android)

### Interaction Testing

- [ ] Arrow buttons work
- [ ] Dot indicators work
- [ ] Swipe gestures work on mobile
- [ ] Keyboard navigation (arrow keys)
- [ ] Auto-advance works
- [ ] Pause on hover works
- [ ] Scroll indicator is visible

### Accessibility Testing

- [ ] Screen reader announces slides
- [ ] Focus indicators visible
- [ ] Keyboard navigation works
- [ ] Alt text present for all images
- [ ] ARIA labels correct

## Step 8: Performance Optimization

### Image Optimization

Use Next.js image optimization:

```bash
# Install sharp for optimized image processing
pnpm add sharp
```

### Lazy Loading

The component already uses Next.js Image with lazy loading for non-priority slides.

### Preload Critical Images

The first slide automatically loads with `priority={true}`.

## Common Issues & Solutions

### Images Not Loading

- Verify file paths are correct
- Check image files exist in `/public/images/`
- Ensure file names match exactly (case-sensitive)

### Text Not Visible

- Check image contrast (images may be too light)
- Adjust overlay opacity in `SlideImage.tsx` if needed
- Ensure sufficient padding for mobile viewports

### Transitions Not Smooth

- Verify CSS animations are enabled in browser
- Check for conflicting CSS in parent components
- Test on different devices (some have reduced motion settings)

### Auto-Advance Not Working

- Check `autoAdvance` prop is set to `true`
- Verify `interval` is a positive number
- Check browser console for errors

### Mobile Swipe Not Working

- Test on actual device (not just browser DevTools)
- Check for conflicting touch event handlers
- Ensure no overlay elements blocking touch events

## Deployment Checklist

Before going live:

- [ ] All images optimized and uploaded
- [ ] Alt text written for all slides
- [ ] CTA links verified
- [ ] Copy reviewed and approved
- [ ] Tested on all major browsers
- [ ] Tested on mobile devices
- [ ] Accessibility audit passed
- [ ] Performance audit (Lighthouse) passed
- [ ] Stakeholder approval received

## Content Update Process

To update slides in the future:

1. **Add New Image**: Upload to `/public/images/`
2. **Update Slide Data**: Modify the `heroSlides` array in `page.tsx`
3. **Test Locally**: Run `pnpm dev` and test all interactions
4. **Deploy**: Commit changes and deploy to production

Example:

```tsx
// Add new slide
const heroSlides = [
  {
    id: "new-slide",
    imageUrl: "/images/hero-new.jpg",
    alt: "Description of new image",
    title: "New Headline",
    subtitle: "New supporting text",
    cta: { label: "New CTA", href: "/page" },
  },
  // ... existing slides
];
```

## Support & Troubleshooting

If you encounter issues:

1. Check the component README: `components/slideshow/README.md`
2. Review examples: `components/slideshow/example.tsx`
3. Check Next.js Image docs: https://nextjs.org/docs/app/api-reference/components/image
4. Verify Tailwind CSS is working: Test with utility classes

## Next Steps

After integration:

1. Monitor user engagement metrics
2. Gather feedback on slide content
3. A/B test different CTAs
4. Consider adding more slides based on seasonal promotions
5. Update images periodically to keep content fresh

---

**Need Help?** Refer to the full documentation in `README.md` or the implementation summary in `IMPLEMENTATION_SUMMARY.md`.
