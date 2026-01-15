# For-Sale Listings Implementation Summary

**Issue**: rhosyngsd.com-9kb
**Status**: Complete
**Date**: 2026-01-15

## Overview

Implemented a complete for-sale listings section for the Rhosyn German Shepherds website, including page, API endpoint, and card component.

## Files Created

### 1. `/components/for-sale/ForSaleCard.tsx`

**Purpose**: Display individual for-sale listing cards

**Features**:

- Primary listing image with fallback
- Title and description excerpt
- Price display (GBP formatting or "Price on Request")
- Availability badges (Available, Reserved, Sold)
- Sex badge (M/F)
- Age calculation from date of birth
- Links to sire/dam profiles
- "View Details" and "Contact" buttons
- Responsive design with hover effects

**Key Functions**:

- `formatPrice()` - Format price in GBP currency
- `calculateAge()` - Calculate age from DOB (days, months, years)
- `extractPlainText()` - Strip HTML from rich text description
- `getStatusBadge()` - Get badge configuration for status

### 2. `/components/for-sale/index.ts`

**Purpose**: Export for-sale components for clean imports

**Exports**:

- `ForSaleCard` component
- `ForSaleListing` type
- `ForSaleStatus` type

### 3. `/app/api/for-sale/route.ts`

**Purpose**: API endpoint to fetch for-sale listings from PayloadCMS

**Features**:

- Query PayloadCMS `for-sale` collection
- Filter by status (available, reserved, sold)
- Filter by age category (puppy, young, adult)
- Automatic age categorization:
  - Puppy: 0-6 months
  - Young Adult: 6-24 months
  - Trained Adult: 24+ months
- Transform PayloadCMS data to frontend format
- Extract plain text from Lexical editor rich text
- ValKey caching (30 min TTL)
- Graceful error handling when PayloadCMS not installed

**Cache Strategy**:

- Key: `content:for-sale:{category}-{status}`
- TTL: 30 minutes (frequently updated inventory)

**API Response**:

```json
{
  "listings": [...],
  "categorized": {
    "all": [...],
    "puppies": [...],
    "young": [...],
    "adults": [...],
    "counts": {
      "all": 0,
      "puppies": 0,
      "young": 0,
      "adults": 0
    }
  },
  "category": "all",
  "status": "available"
}
```

### 4. `/app/for-sale/page.tsx`

**Purpose**: Server component with metadata export

**Features**:

- SEO metadata with keywords and OpenGraph
- Renders `ForSalePageClient`

**Metadata**:

- Title: "German Shepherd Puppies & Dogs for Sale | Rhosyn German Shepherds"
- Description: Champion bloodlines, health testing, breeder support
- Keywords: GSD puppies, champion bloodlines, UK German Shepherds

### 5. `/app/for-sale/ForSalePageClient.tsx`

**Purpose**: Client component for interactive for-sale page

**Features**:

- Hero section with CTA buttons
- Category filter buttons (All, Puppies, Young Adults, Trained Adults)
- Real-time category counts
- Loading state with spinner
- Error state with helpful message
- Empty state for no listings
- Grid layout of for-sale cards
- "How to Apply" information section
- Contact CTA
- Responsive design (mobile, tablet, desktop)

**User Flow**:

1. User lands on page
2. Sees hero with call-to-action
3. Filters by category
4. Views available listings in grid
5. Clicks listing for details or contact button
6. Reads application process
7. Contacts kennel

## Design Decisions

### Age Categories

- **Puppies** (0-6 months): Young, still socializing
- **Young Adults** (6-24 months): Adolescent, trainable
- **Trained Adults** (24+ months): Mature, potentially trained

### Pricing

- Display price in GBP (£)
- "Price on Request" for listings without price
- No cents/pence (whole numbers only)

### Status Badges

- **Draft**: Gray (admin only, not shown to public)
- **Available**: Green (ready to purchase)
- **Reserved**: Yellow (deposit paid, pending pickup)
- **Sold**: Red (completed sale)

### Cache Strategy

- 30-minute TTL (balance between freshness and performance)
- Frequently updated as listings change
- Separate cache keys per category/status combination

### Error Handling

- Graceful degradation when PayloadCMS not installed
- Helpful error messages for users
- Console logging for debugging

## Dependencies

### Required Packages (Not Yet Installed)

```bash
pnpm add payload @payloadcms/next @payloadcms/richtext-lexical @payloadcms/db-postgres
```

### Existing Dependencies Used

- Next.js 16 (App Router, React 19)
- ValKey/Redis caching (`lib/cache.ts`)
- Tailwind CSS v4
- TypeScript (strict mode)

## Integration Points

### PayloadCMS Collection

Uses the existing `ForSale` collection (`collections/ForSale.ts`):

- Fields: title, slug, description, images, price, sex, dateOfBirth, sireLink, damLink, status, publishedAt
- Access control: Public can only see "available" status
- Rich text: Lexical editor format

### Tailwind CSS

Uses existing design tokens:

- `rhosyn-red`, `rhosyn-rose` - Primary colors
- `warm-white`, `soft-gray` - Neutral backgrounds
- `text-primary`, `text-secondary`, `text-muted` - Text hierarchy
- `font-display` - Headings
- Responsive breakpoints: `sm:`, `md:`, `lg:`

### ValKey Cache

Uses existing cache module (`lib/cache.ts`):

- Key prefix: `CACHE_KEYS.CONTENT`
- TTL: `CACHE_TTL.SHORT * 6` (30 minutes)

## Testing Checklist

- [ ] Page loads without errors
- [ ] Hero section displays correctly
- [ ] Category filters work
- [ ] Loading state shows while fetching
- [ ] Error state displays when API fails
- [ ] Empty state shows when no listings
- [ ] Cards display correctly in grid
- [ ] Images load with fallback
- [ ] Price formatting correct (GBP)
- [ ] Age calculation accurate
- [ ] Status badges show correct colors
- [ ] Links to sire/dam work
- [ ] Contact buttons navigate correctly
- [ ] Responsive design on mobile/tablet/desktop
- [ ] SEO metadata correct
- [ ] Cache works (30 min TTL)

## Future Enhancements

1. **Individual Listing Pages**: Create `/for-sale/[slug]/page.tsx` for detailed listing views
2. **Image Gallery**: Add lightbox/carousel for multiple images
3. **Enquiry Form**: Inline form on listing detail page
4. **Waiting List**: Signup for notifications when new puppies available
5. **Sold Archive**: Historical listings page
6. **Admin Dashboard**: Quick stats on admin panel
7. **Email Alerts**: Notify admins when new enquiry received

## Notes

- PayloadCMS integration is pending package installation
- API endpoint returns helpful error when PayloadCMS not configured
- Page gracefully degrades with error message suggesting contacting directly
- All TypeScript types properly defined
- Component follows existing codebase patterns
- Accessible markup with ARIA attributes
- Performance optimized with Next.js Image component
- Cache invalidation strategy aligns with inventory update frequency

## Completion Status

✅ ForSaleCard component created
✅ API endpoint created
✅ Page layout created
✅ Metadata configured
✅ Error handling implemented
✅ Loading states implemented
✅ Responsive design implemented
✅ Cache integration implemented
✅ TypeScript types defined

**Ready for testing once PayloadCMS packages are installed.**
