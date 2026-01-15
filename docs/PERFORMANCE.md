# Performance Optimization Guide

This document outlines the performance optimizations implemented for rhosyngsd.com to handle the 53,000+ dog database efficiently.

## Table of Contents

1. [Overview](#overview)
2. [Image Optimization](#image-optimization)
3. [Code Splitting](#code-splitting)
4. [Bundle Analysis](#bundle-analysis)
5. [Database Optimization](#database-optimization)
6. [Caching Strategy](#caching-strategy)
7. [Web Vitals Monitoring](#web-vitals-monitoring)
8. [Performance Checklist](#performance-checklist)

---

## Overview

Key performance metrics targets:

- **LCP (Largest Contentful Paint)**: < 2.5s
- **FID (First Input Delay)**: < 100ms
- **CLS (Cumulative Layout Shift)**: < 0.1
- **TTFB (Time to First Byte)**: < 800ms
- **Bundle Size**: < 200KB initial JS

---

## Image Optimization

### Configuration (`next.config.ts`)

```typescript
images: {
  formats: ["image/avif", "image/webp"],
  deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
  imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
}
```

### Features

1. **Modern Formats**: AVIF (fallback to WebP, then JPEG)
   - AVIF: ~50% smaller than JPEG
   - WebP: ~30% smaller than JPEG

2. **Blur Placeholders**: Automatic LQIP generation
   - Uses `<OptimizedImage>` component
   - Reduces perceived load time

3. **Lazy Loading**: Automatic for off-screen images
   - Uses native `loading="lazy"`
   - Only eager-load above-the-fold images

4. **Responsive Images**: Automatic srcset generation
   - Serves optimal size per device
   - Reduces bandwidth usage

### Usage

```tsx
import OptimizedImage from "@/components/ui/OptimizedImage";

// With blur placeholder
<OptimizedImage
  src="/dogs/rhosyn-champion.jpg"
  alt="Champion dog"
  width={800}
  height={600}
  priority={false} // Lazy load
  blurDataURL="data:image/..." // Optional custom blur
/>

// Fill container
<OptimizedImage
  src="/dogs/rhosyn-champion.jpg"
  alt="Champion dog"
  fill
  sizes="(max-width: 768px) 100vw, 50vw"
/>
```

---

## Code Splitting

### Automatic Splitting (Next.js App Router)

- Route-based code splitting by default
- Each page loads only required JavaScript

### Dynamic Imports

Heavy components are lazy-loaded:

#### 1. PedigreeViewer (lazy-loaded)

```tsx
import PedigreeViewerDynamic from "@/components/pedigree/PedigreeViewerDynamic";

<PedigreeViewerDynamic slug={slug} />;
```

**Why**: Complex recursive rendering for 5 generations, Zustand state management

**Impact**: ~45KB reduction in initial bundle

#### 2. LinebreedingReport (lazy-loaded)

```tsx
import LinebreedingReportDynamic from "@/components/linebreeding/LinebreedingReportDynamic";

<LinebreedingReportDynamic dogName={dogName} />;
```

**Why**: COI calculations, data visualization components

**Impact**: ~30KB reduction in initial bundle

### Package Optimization

Configured in `next.config.ts`:

```typescript
experimental: {
  optimizePackageImports: ["zod", "zustand", "lucide-react"],
}
```

**Impact**: Tree-shaking and smaller bundle sizes

---

## Bundle Analysis

### Running Bundle Analyzer

```bash
# Analyze production bundle
pnpm analyze

# Or manually
ANALYZE=true pnpm build
```

This opens an interactive visualization showing:

- Bundle composition
- Large dependencies
- Duplicate code
- Optimization opportunities

### Key Metrics to Monitor

- **First Load JS**: < 200KB (target)
- **Total Size**: Track growth over time
- **Shared Bundles**: Common code across routes
- **Route Bundles**: Page-specific code

### Optimization Tips

1. **Lazy Load** components not needed for initial render
2. **Dynamic Import** heavy libraries (e.g., PDF generation, charts)
3. **Tree Shaking**: Import only what you need

   ```tsx
   // Good
   import { specificFunction } from "library";

   // Bad
   import * as library from "library";
   ```

---

## Database Optimization

### Connection Pooling

Optimized for 53k dog database (`lib/db.ts`):

```typescript
{
  max: 20,                    // Max connections
  min: 5,                     // Min idle connections
  idleTimeoutMillis: 30000,   // 30s idle timeout
  connectionTimeoutMillis: 3000, // 3s connection timeout
  statement_timeout: 10000,   // 10s max query time
  keepAlive: true,            // Keep connections alive
  application_name: "rhosyn_web", // For monitoring
}
```

### Environment Variables

Add to `.env.local`:

```bash
# Database Pool Settings
DB_POOL_MAX=20              # Max connections (default: 20)
DB_POOL_MIN=5               # Min idle connections (default: 5)
DB_IDLE_TIMEOUT=30000       # Idle timeout in ms (default: 30s)
DB_CONNECTION_TIMEOUT=3000  # Connection timeout in ms (default: 3s)
DB_STATEMENT_TIMEOUT=10000  # Query timeout in ms (default: 10s)
DB_QUERY_TIMEOUT=10000      # Alternative query timeout
```

### Query Optimization

1. **Use Indexes**: Already configured in `reference/schema.sql`
   - Name lookups: `idx_dogs_name`, `idx_dogs_name_trgm`
   - Pedigree traversal: `idx_dogs_sire`, `idx_dogs_dam`
   - Featured listings: Partial indexes for boolean flags

2. **Cache Results**: Use ValKey/Redis (see Caching Strategy)

3. **Limit Result Sets**: Always paginate large queries

   ```sql
   SELECT * FROM dogs
   WHERE activated = TRUE
   LIMIT 50 OFFSET 0;
   ```

4. **Prepared Statements**: Use parameterized queries
   ```typescript
   await query("SELECT * FROM dogs WHERE name = $1", [name]);
   ```

---

## Caching Strategy

### ValKey/Redis Configuration

Already configured in `lib/cache.ts`:

```typescript
CACHE_TTL = {
  SHORT: 300, // 5 minutes
  MEDIUM: 3600, // 1 hour - Dog profiles, search results
  LONG: 86400, // 24 hours - Pedigree data (expensive)
  WEEK: 604800, // 7 days - Static content
};
```

### HTTP Cache Headers

Configured in `next.config.ts`:

| Resource                      | Cache-Control                                          | TTL      |
| ----------------------------- | ------------------------------------------------------ | -------- |
| Static Assets (images, fonts) | `public, max-age=31536000, immutable`                  | 1 year   |
| API Endpoints (general)       | `no-store, must-revalidate`                            | No cache |
| Dog Profiles API              | `public, max-age=3600, stale-while-revalidate=86400`   | 1 hour   |
| Pedigree API                  | `public, max-age=86400, stale-while-revalidate=604800` | 24 hours |

### ISR (Incremental Static Regeneration)

Used on homepage and featured listings:

```typescript
// In page.tsx
export const revalidate = 3600; // Revalidate every hour

// Or in fetch
fetch("/api/featured-dogs", {
  next: { revalidate: 3600 },
});
```

### Cache Invalidation

```typescript
import { invalidateDogCache, invalidateFeaturedDogs } from "@/lib/cache";

// Invalidate specific dog
await invalidateDogCache(slug);

// Invalidate featured dogs lists
await invalidateFeaturedDogs();
```

---

## Web Vitals Monitoring

### Setup

Web Vitals component automatically tracks Core Web Vitals:

```tsx
// Already configured in app/layout.tsx
import { WebVitals } from "@/components/analytics/WebVitals";

<WebVitals enabled={true} debug={process.env.NODE_ENV === "development"} />;
```

### Metrics Tracked

1. **CLS (Cumulative Layout Shift)**
   - Target: < 0.1
   - Measures: Visual stability

2. **FID (First Input Delay)**
   - Target: < 100ms
   - Measures: Interactivity

3. **FCP (First Contentful Paint)**
   - Target: < 1.8s
   - Measures: Perceived load speed

4. **LCP (Largest Contentful Paint)**
   - Target: < 2.5s
   - Measures: Main content load

5. **TTFB (Time to First Byte)**
   - Target: < 800ms
   - Measures: Server response time

6. **INP (Interaction to Next Paint)**
   - Target: < 200ms
   - Measures: Responsiveness

### Viewing Metrics

**Development**: Check browser console for color-coded metrics

**Production**:

- Metrics logged to browser console (if debug enabled)
- Can send to custom analytics endpoint
- Integration with Google Analytics 4 (uncomment in WebVitals.tsx)

### Custom Analytics Endpoint

Create `/app/api/analytics/vitals/route.ts`:

```typescript
export async function POST(request: Request) {
  const vitals = await request.json();

  // Store in database or send to analytics service
  console.log("Web Vitals:", vitals);

  return new Response("OK", { status: 200 });
}
```

---

## Performance Checklist

### Pre-Deployment

- [ ] Run bundle analyzer: `pnpm analyze`
- [ ] Check bundle size < 200KB initial JS
- [ ] Test Core Web Vitals in Lighthouse
- [ ] Verify images use AVIF/WebP formats
- [ ] Confirm lazy loading works for off-screen content
- [ ] Test database query performance with large datasets
- [ ] Verify cache headers are correct
- [ ] Enable compression (gzip/brotli) on server
- [ ] Set up CDN for static assets

### Post-Deployment

- [ ] Monitor Web Vitals in production
- [ ] Check cache hit rates (ValKey/Redis)
- [ ] Monitor database connection pool usage
- [ ] Track page load times across regions
- [ ] Review largest bundles and optimize if needed
- [ ] Check for unused CSS/JS
- [ ] Verify image optimization is working
- [ ] Test on slow 3G connections

### Ongoing Optimization

- [ ] Weekly: Review bundle size trends
- [ ] Monthly: Audit dependencies for updates
- [ ] Quarterly: Re-run Lighthouse audits
- [ ] Annually: Full performance review

---

## Tools & Resources

### Performance Testing

- **Lighthouse**: Built into Chrome DevTools
- **WebPageTest**: https://www.webpagetest.org/
- **GTmetrix**: https://gtmetrix.com/
- **PageSpeed Insights**: https://pagespeed.web.dev/

### Monitoring

- **Next.js Analytics**: Built-in performance monitoring
- **Vercel Analytics**: Real User Monitoring (RUM)
- **Google Analytics 4**: With Web Vitals integration
- **Sentry**: Error tracking + performance monitoring

### Bundle Analysis

```bash
# Interactive bundle visualization
pnpm analyze

# Source map explorer (if needed)
npx source-map-explorer .next/static/chunks/*.js
```

---

## Troubleshooting

### Large Bundle Size

1. Check `pnpm analyze` output
2. Look for duplicate dependencies
3. Use dynamic imports for heavy components
4. Enable package optimization in next.config.ts

### Slow Database Queries

1. Check `pg_stat_statements` for slow queries
2. Add indexes where needed (see schema.sql)
3. Increase cache TTL for expensive operations
4. Use pagination for large result sets

### High Server Response Time

1. Increase database connection pool size
2. Enable Redis/ValKey caching
3. Use CDN for static assets
4. Consider edge caching (Vercel, Cloudflare)

### Poor LCP Score

1. Prioritize hero images: `priority={true}`
2. Inline critical CSS
3. Reduce server response time (TTFB)
4. Use CDN for assets

---

## Next Steps

1. Set up production monitoring
2. Create performance dashboard
3. Configure automated Lighthouse CI
4. Set up alerting for performance regressions
5. Implement Progressive Web App (PWA) features

---

**Last Updated**: 2026-01-15
**Owner**: Development Team
**Status**: Active
