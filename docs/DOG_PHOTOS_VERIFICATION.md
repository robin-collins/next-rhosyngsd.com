# Dog Photos Integration - Verification Checklist

**Date**: 2026-01-15
**Status**: Ready for Testing

## Pre-Testing Verification

### Code Quality

- ✅ No lint errors in new files
- ✅ No TypeScript errors in new files
- ✅ TypeScript strict mode compatible
- ✅ All imports properly typed
- ✅ No `any` types used (replaced with proper type definitions)
- ✅ Next.js Image component used (no raw img tags)

### Files Created

- ✅ `/lib/dog-photos.ts` - Helper functions for fetching photos
- ✅ `/components/dogs/DogPhotoCarousel.tsx` - Carousel component
- ✅ `/DOG_PHOTOS_INTEGRATION.md` - Integration documentation

### Files Modified

- ✅ `/app/dogs/[slug]/page.tsx` - Uses PayloadCMS instead of PostgreSQL
- ✅ `/components/dogs/DogProfile.tsx` - Uses carousel instead of single photo
- ✅ `/components/dogs/index.ts` - Exports carousel component

## Testing Checklist

### Development Server

- [ ] Run `pnpm dev` - server starts without errors
- [ ] Navigate to `/admin/collections/dog-photos` - collection loads
- [ ] PayloadCMS types generate correctly (`payload-types.ts`)

### Photo Upload (via Admin UI)

- [ ] Click "Create New" in dog-photos collection
- [ ] Type dog name - typeahead suggestions appear
- [ ] Select dog from dropdown - dogId auto-populates
- [ ] Upload photo - multiple sizes generated (thumbnail, carousel, fullsize)
- [ ] Add optional caption
- [ ] Set display order
- [ ] Save - photo record created successfully

### Dog Profile Display - Zero Photos

- [ ] Navigate to dog profile with no photos
- [ ] Placeholder image displays correctly
- [ ] No carousel controls shown
- [ ] Page layout looks correct

### Dog Profile Display - Single Photo

- [ ] Upload 1 photo for a dog
- [ ] Navigate to dog profile
- [ ] Single photo displays in proper aspect ratio
- [ ] Caption displays if present
- [ ] No carousel controls (arrows, dots)
- [ ] No photo counter shown

### Dog Profile Display - Multiple Photos (2-10)

- [ ] Upload 2-10 photos for a dog
- [ ] Navigate to dog profile
- [ ] First photo displays by default
- [ ] Left/right arrow buttons appear
- [ ] Clicking arrows changes photos
- [ ] Photo counter shows correctly (e.g., "2 / 5")
- [ ] Dot indicators appear at bottom
- [ ] Clicking dots navigates to correct photo
- [ ] Active dot is highlighted
- [ ] Captions display for each photo
- [ ] Keyboard left/right arrows work
- [ ] Touch swipe gestures work (mobile)

### Dog Profile Display - Many Photos (>10)

- [ ] Upload >10 photos for a dog
- [ ] Navigate to dog profile
- [ ] Thumbnail strip appears instead of dots
- [ ] Thumbnails show correct preview images
- [ ] Clicking thumbnail navigates to photo
- [ ] Active thumbnail is highlighted/scaled
- [ ] Thumbnail strip is scrollable horizontally

### Responsive Design

- [ ] Desktop (1200px+) - carousel fills layout properly
- [ ] Tablet (768px) - carousel scales correctly
- [ ] Mobile (375px) - carousel is touch-friendly
- [ ] Arrow buttons are properly sized on mobile
- [ ] Photo counter is readable on all screen sizes

### Performance

- [ ] First photo loads with priority (no LCP delay)
- [ ] Subsequent photos lazy load
- [ ] Image optimization working (WebP/AVIF)
- [ ] Carousel size images used (1200x800)
- [ ] Thumbnails use thumbnail size (400x400)
- [ ] No network waterfall issues

### Accessibility

- [ ] All buttons have aria-labels
- [ ] Keyboard navigation works (tab, arrow keys)
- [ ] Screen reader announces photo changes
- [ ] Focus indicators visible
- [ ] Image alt text appropriate

### Edge Cases

- [ ] Dog name with special characters
- [ ] Dog name with German variants (von/vom/v)
- [ ] Very long captions wrap properly
- [ ] Missing thumbnail URLs fall back to main URL
- [ ] Network error handling (graceful degradation)

## Integration Testing

### Data Flow

- [ ] PayloadCMS collection stores photos correctly
- [ ] `getDogPhotos()` fetches correct photos
- [ ] Photos sorted by displayOrder
- [ ] Photo URLs are correct and accessible
- [ ] Caption data passes through correctly

### Admin Workflow

- [ ] Can add photos for existing dogs
- [ ] Can edit photo captions
- [ ] Can reorder photos (change displayOrder)
- [ ] Can delete photos
- [ ] Typeahead search finds dogs correctly

## Migration Testing (Optional)

If migrating from PostgreSQL `dog_photos` table:

- [ ] Export existing photos from PostgreSQL
- [ ] Upload to PayloadCMS via admin or script
- [ ] Verify photo counts match
- [ ] Verify photos display correctly
- [ ] Compare old vs new side-by-side
- [ ] Drop PostgreSQL table after verification

## Known Issues / Limitations

- PayloadCMS types file (`payload-types.ts`) must be generated before build
- Photos must match exact dog name (case-sensitive via normalize function)
- Maximum 100 photos per dog (configurable in helper function)
- Thumbnail strip horizontal scrollbar visible on >10 photos

## Sign-Off

- [ ] Developer tested all scenarios
- [ ] Code reviewed (if applicable)
- [ ] Documentation complete
- [ ] Ready for production deployment

---

**Notes**:

Add any testing notes or issues discovered here.
