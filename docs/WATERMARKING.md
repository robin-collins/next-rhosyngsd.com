# Image Watermarking

Watermarking system for protecting dog photos on rhosyngsd.com.

## Overview

The watermarking system applies a subtle, semi-transparent "rhosyngsd.com" overlay to dog photos to protect intellectual property while maintaining a professional appearance. The original images are preserved unchanged - watermarks are applied only during display.

## Features

- **CSS Overlay**: Fast, no server processing required
- **Configurable**: Opacity, position, and appearance customizable
- **PayloadCMS Integration**: Respects `watermarked` flag from media collection
- **Performance**: Zero impact on image loading or server resources
- **Accessibility**: Watermark is `aria-hidden` and non-interactive

## Architecture

### Components

1. **WatermarkedImage** (`components/ui/WatermarkedImage.tsx`)
   - General-purpose image component with watermark overlay
   - Built on Next.js Image optimization
   - Supports all standard Image props

2. **WatermarkedDogPhoto** (`components/ui/WatermarkedImage.tsx`)
   - Convenience wrapper for dog photos
   - Includes fallback silhouette for missing images
   - 4:3 aspect ratio container

3. **DogPhoto** (`components/dogs/DogPhoto.tsx`)
   - Main dog photo component (now uses WatermarkedDogPhoto)
   - Backward compatible with existing code
   - Watermarking enabled by default

### Utilities

**lib/watermark.ts**

- Configuration management
- Position calculations
- Watermark decision logic

## Usage

### Basic Usage

```tsx
import { WatermarkedImage } from "@/components/ui";

<WatermarkedImage
  src="/path/to/image.jpg"
  alt="Dog photo"
  fill
  sizes="(max-width: 768px) 100vw, 50vw"
/>;
```

### Dog Photos

```tsx
import { DogPhoto } from "@/components/dogs";

<DogPhoto
  src={dog.photo_url}
  alt={dog.name}
  watermarked={true} // Default
/>;
```

### Disable Watermark

```tsx
<DogPhoto
  src={dog.photo_url}
  alt={dog.name}
  watermarked={false} // Disable for specific image
/>
```

### Custom Configuration

```tsx
<WatermarkedImage
  src="/path/to/image.jpg"
  alt="Dog photo"
  fill
  watermarkConfig={{
    opacity: 0.5,
    position: "bottom-left",
    padding: 20,
  }}
/>
```

## Configuration

### Environment Variables

```bash
# .env.local or .env
NEXT_PUBLIC_WATERMARK_OPACITY=0.3  # 0.0 (invisible) to 1.0 (opaque)
```

### Default Configuration

```typescript
{
  enabled: true,
  opacity: 0.3,
  position: 'bottom-right',
  padding: 16,
  imagePath: '/images/watermark.svg'
}
```

### Available Positions

- `top-left`
- `top-right`
- `bottom-left`
- `bottom-right` (default)

## PayloadCMS Integration

The Media collection includes a `watermarked` checkbox field:

```typescript
{
  name: 'watermarked',
  type: 'checkbox',
  label: 'Apply Watermark',
  defaultValue: true,
}
```

Components automatically respect this flag when passed from media queries:

```tsx
<WatermarkedImage
  src={media.url}
  alt={media.alt}
  watermarked={media.watermarked} // From PayloadCMS
  fill
/>
```

## Customization

### Change Watermark Image

1. Replace `/public/images/watermark.svg` with your design
2. Keep dimensions around 150-200px wide for best results
3. Use white/light color (opacity handles visibility)

### Change Default Position

Edit `lib/watermark.ts`:

```typescript
export const DEFAULT_WATERMARK_CONFIG = {
  // ...
  position: "bottom-left", // Change here
  // ...
};
```

### Change Default Opacity

Set environment variable:

```bash
NEXT_PUBLIC_WATERMARK_OPACITY=0.5
```

## Future Enhancements

### Server-side Watermarking with Sharp

For downloadable watermarked images, integrate Sharp library:

```bash
pnpm add sharp
```

Example implementation:

```typescript
import sharp from "sharp";

async function applyServerWatermark(
  inputPath: string,
  outputPath: string,
  watermarkPath: string,
) {
  const watermark = await sharp(watermarkPath)
    .resize(200)
    .composite([
      {
        blend: "over",
        gravity: "southeast",
      },
    ])
    .toBuffer();

  await sharp(inputPath)
    .composite([
      {
        input: watermark,
        gravity: "southeast",
        blend: "over",
      },
    ])
    .toFile(outputPath);
}
```

### PayloadCMS Upload Hook

Add automatic watermarking on upload:

```typescript
// collections/Media.ts
hooks: {
  afterChange: [
    async ({ doc, req }) => {
      if (doc.watermarked && doc.filename) {
        // Apply server-side watermark
        await applyServerWatermark(doc.filename);
      }
    },
  ];
}
```

## Troubleshooting

### Watermark not visible

1. Check environment variable is set: `NEXT_PUBLIC_WATERMARK_OPACITY=0.3`
2. Verify watermark image exists: `/public/images/watermark.svg`
3. Check component prop: `watermarked={true}`

### Watermark too prominent

Lower opacity in environment variable:

```bash
NEXT_PUBLIC_WATERMARK_OPACITY=0.2
```

### Watermark in wrong position

Pass custom position:

```tsx
<WatermarkedImage
  src={src}
  alt={alt}
  watermarkConfig={{ position: "bottom-left" }}
  fill
/>
```

## Testing

```bash
# Development server
pnpm dev

# Visit any page with dog photos
# Watermark should appear in bottom-right corner at 30% opacity

# Build test
pnpm build
```

## Performance

- **No server overhead**: CSS overlay only
- **No image processing**: Original files served unchanged
- **Lazy loading**: Watermark loaded with image (Next.js optimization)
- **Bundle size**: Minimal (~2KB watermark SVG + utilities)

## Security Note

CSS watermarks are **display-only protection**. They:

- Deter casual copying
- Add branding to shared images
- Do NOT prevent determined users from accessing originals

For maximum protection:

1. Keep high-resolution originals offline
2. Serve appropriately sized images (not full resolution)
3. Consider server-side watermarking for downloads
4. Use rate limiting on image endpoints

## Related Files

- `/components/ui/WatermarkedImage.tsx` - Main component
- `/components/dogs/DogPhoto.tsx` - Dog photo wrapper
- `/lib/watermark.ts` - Utility functions
- `/public/images/watermark.svg` - Watermark asset
- `/collections/Media.ts` - PayloadCMS media config
- `/.env.example` - Configuration example
