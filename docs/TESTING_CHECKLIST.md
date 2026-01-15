# Performance Optimizations Testing Checklist

Issue: 6ek - Performance optimizations for 53k dog database

## Pre-Deployment Testing

### 1. Bundle Analysis

```bash
# Run bundle analyzer
pnpm analyze
```

**Expected Results**:

- [ ] Initial JS bundle < 200KB
- [ ] No unexpected large dependencies
- [ ] Clear separation of route bundles

### 2. Image Optimization

**Test Pages**:

- [ ] Homepage (`/`) - Hero slideshow with blur placeholders
- [ ] Dog profile pages (`/dogs/[slug]`) - Lazy-loaded images
- [ ] Pedigree pages (`/pedigree/[slug]`) - Optimized thumbnails

**Verify**:

- [ ] Images serve in AVIF format (check Network tab)
- [ ] Blur placeholders visible before full image loads
- [ ] Off-screen images lazy-load (check Network tab)
- [ ] Fallback to WebP/JPEG for unsupported browsers

### 3. Code Splitting & Dynamic Imports

**Test Page**: `/pedigree/[slug]`

**Verify**:

- [ ] Page loads without PedigreeViewer initially
- [ ] PedigreeViewer loads when scrolling into view
- [ ] LinebreedingReport loads dynamically
- [ ] Loading states display correctly
- [ ] No hydration errors in console

**Check DevTools**:

```javascript
// In browser console, check loaded chunks
performance
  .getEntriesByType("resource")
  .filter((r) => r.name.includes(".js"))
  .map((r) => ({ name: r.name.split("/").pop(), size: r.transferSize }));
```

### 4. Database Connection Pooling

**Environment Variables** (add to `.env.local`):

```bash
DB_POOL_MAX=20
DB_POOL_MIN=5
DB_STATEMENT_TIMEOUT=10000
```

**Test Load**:

```bash
# Run load test (if available)
# Or manually test with multiple concurrent requests
```

**Verify**:

- [ ] Multiple concurrent users don't timeout
- [ ] Database connections are reused
- [ ] No "too many connections" errors
- [ ] Queries complete within 10s timeout

### 5. Caching Headers

**Test with curl**:

```bash
# Static assets (should cache for 1 year)
curl -I https://rhosyngsd.com/images/hero.jpg | grep -i cache

# Dog profiles API (should cache for 1 hour)
curl -I https://rhosyngsd.com/api/dogs/rhosyn-champion | grep -i cache

# Pedigree API (should cache for 24 hours)
curl -I https://rhosyngsd.com/api/pedigree/rhosyn-champion | grep -i cache
```

**Expected Headers**:

- [ ] Static assets: `max-age=31536000, immutable`
- [ ] Dog profiles: `max-age=3600, stale-while-revalidate=86400`
- [ ] Pedigree: `max-age=86400, stale-while-revalidate=604800`

### 6. Web Vitals Monitoring

**Development**:

```bash
pnpm dev
```

**Verify in Browser Console**:

- [ ] Web Vitals initialization message appears
- [ ] Metrics logged with color codes:
  - 🟢 Green = Good
  - 🟡 Orange = Needs improvement
  - 🔴 Red = Poor

**Metrics to Check**:

- [ ] CLS < 0.1 (green)
- [ ] FID < 100ms (green)
- [ ] LCP < 2.5s (green)
- [ ] TTFB < 800ms (green)

**Production**:

- [ ] Web Vitals sent to Umami Analytics
- [ ] Custom events tracked correctly

## Performance Benchmarks

### Lighthouse Audit

Run on key pages:

1. Homepage (`/`)
2. Dog profile (`/dogs/[slug]`)
3. Pedigree page (`/pedigree/[slug]`)
4. Search page (`/search`)

**Target Scores**:

- [ ] Performance: > 90
- [ ] Accessibility: > 95
- [ ] Best Practices: > 90
- [ ] SEO: > 95

### WebPageTest

Test from multiple locations:

- [ ] North America
- [ ] Europe
- [ ] Asia-Pacific

**Target Metrics**:

- [ ] First Contentful Paint < 1.8s
- [ ] Speed Index < 3.0s
- [ ] Time to Interactive < 3.5s

## Load Testing

### Concurrent Users

Test with increasing load:

```bash
# Example with Apache Bench (if available)
ab -n 1000 -c 50 https://rhosyngsd.com/
```

**Verify**:

- [ ] 50 concurrent users: No errors
- [ ] 100 concurrent users: < 1% error rate
- [ ] Database connection pool handles load
- [ ] Cache hit rate > 80%

### Database Performance

**Test Queries**:

1. Search dogs by name (partial match)
2. Get pedigree (5 generations)
3. Calculate linebreeding (COI)
4. Get progeny list (paginated)

**Target Response Times**:

- [ ] Simple queries: < 100ms
- [ ] Pedigree queries: < 500ms
- [ ] Linebreeding: < 1s
- [ ] Search (no cache): < 300ms

## Browser Compatibility

Test on:

- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Safari (iOS)
- [ ] Mobile Chrome (Android)

**Verify**:

- [ ] Images load correctly
- [ ] AVIF/WebP fallback works
- [ ] Dynamic imports work
- [ ] Web Vitals tracking works

## Regression Testing

After deployment, verify:

- [ ] All existing pages still work
- [ ] No hydration errors
- [ ] No console errors
- [ ] Forms still submit correctly
- [ ] Search functionality works
- [ ] Pedigree charts render correctly

## Monitoring Setup

### Post-Deployment

- [ ] Set up performance monitoring dashboard
- [ ] Configure alerts for Core Web Vitals
- [ ] Monitor database connection pool usage
- [ ] Track cache hit rates
- [ ] Set up bundle size tracking in CI/CD

### Weekly Checks

- [ ] Review Web Vitals trends
- [ ] Check for performance regressions
- [ ] Monitor slow queries
- [ ] Review cache statistics

## Known Issues

Document any known issues or limitations:

1. **TypeScript Errors**: Pre-existing TypeScript errors in codebase (not related to performance optimizations)
   - Location: app/(content)/articles/[slug]/page.tsx, lib/schemas/dog.ts, etc.
   - Impact: Does not affect runtime performance
   - Action: Will be fixed separately

2. **Bundle Analyzer**: Requires `@next/bundle-analyzer` package
   - Installed in devDependencies
   - Run with: `ANALYZE=true pnpm build`

## Sign-Off

### Developer

- [ ] All optimizations implemented
- [ ] Code reviewed
- [ ] Documentation complete
- [ ] Local testing passed

### QA

- [ ] Performance benchmarks meet targets
- [ ] No regressions found
- [ ] Browser compatibility verified
- [ ] Load testing passed

### DevOps

- [ ] Environment variables configured
- [ ] Monitoring setup complete
- [ ] Alerts configured
- [ ] Backup tested

---

**Issue**: 6ek
**Date**: 2026-01-15
**Status**: Ready for Testing
