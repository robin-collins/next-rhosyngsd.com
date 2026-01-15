# Legal Pages Implementation

This document describes the implementation of legal pages (Terms of Use, Privacy Policy, Cookie Policy) for Rhosyngsd.com.

## Overview

The legal pages system integrates with PayloadCMS to provide content-managed legal documents with Static Site Generation (SSG) for optimal performance.

## Architecture

### File Structure

```
app/
├── legal/
│   ├── page.tsx                 # Legal pages index
│   ├── [slug]/
│   │   └── page.tsx             # Dynamic legal page (SSG)
│   ├── terms/
│   │   └── page.tsx             # Terms of Use page
│   ├── privacy/
│   │   └── page.tsx             # Privacy Policy page
│   └── cookies/
│       └── page.tsx             # Cookie Policy page
├── api/
│   └── legal/
│       └── route.ts             # API endpoint for legal pages
components/
└── legal/
    ├── LegalPageLayout.tsx      # Layout component
    ├── RichTextContent.tsx      # Rich text renderer
    └── index.ts                 # Exports
lib/
└── utils/
    └── richtext.ts              # Lexical editor utilities
```

### Routes

- `/legal` - Index page listing all legal documents
- `/legal/terms` - Terms of Use (SSG)
- `/legal/privacy` - Privacy Policy (SSG)
- `/legal/cookies` - Cookie Policy (SSG)
- `/legal/[slug]` - Dynamic route for any legal page (SSG)
- `/api/legal` - API endpoint for fetching legal pages

## Features

### Static Site Generation (SSG)

All legal pages are statically generated at build time using PayloadCMS as the data source:

```typescript
export async function generateStaticParams() {
  const payload = await getPayloadHMR({ config });
  const { docs } = await payload.find({
    collection: "legal-pages",
    limit: 100,
  });
  return docs.map((doc) => ({ slug: doc.slug }));
}
```

**Revalidation:** Pages revalidate every 24 hours (`revalidate = 86400`)

### Rich Text Content

The implementation handles Lexical editor format from PayloadCMS:

- **Plain text extraction** - For meta descriptions and summaries
- **HTML conversion** - Renders formatted content with proper styling
- **Table of contents** - Auto-generates from heading structure
- **Heading IDs** - Automatically adds IDs to headings for anchor links

### Caching

API responses are cached with a 28-day TTL (legal content rarely changes):

```typescript
await cache.set(cacheKey, response, CACHE_TTL.WEEK * 4); // 28 days
```

### Components

#### LegalPageLayout

Provides consistent structure for all legal pages:

- Breadcrumb navigation
- Page title and metadata (effective date, last updated)
- Optional table of contents sidebar
- Content area with prose styling
- Footer with contact link

#### RichTextContent

Renders Lexical rich text content as HTML:

- Converts Lexical JSON to semantic HTML
- Applies prose styling for readability
- Handles all common content types (headings, lists, links, code, tables, etc.)

### SEO

Each legal page includes comprehensive metadata:

```typescript
export async function generateMetadata(): Promise<Metadata> {
  const page = await getLegalPage();
  return {
    title: page.seo.title || page.title,
    description:
      page.seo.description || `${page.title} - Rhosyn German Shepherds`,
    openGraph: {
      title: page.seo.title || page.title,
      description:
        page.seo.description || `${page.title} - Rhosyn German Shepherds`,
      type: "website",
    },
  };
}
```

### Styling

Custom prose styles are defined in `app/globals.css`:

- Professional typography with proper hierarchy
- Readable line lengths (65ch max-width)
- Brand colors for links and accents (Rhosyn Red)
- Dark mode support
- Print-friendly styles

## Usage

### Creating Legal Pages in PayloadCMS

1. Navigate to PayloadCMS admin panel (`/admin`)
2. Go to Legal Pages collection
3. Create new legal page:
   - **Title**: Display title (e.g., "Terms of Use")
   - **Slug**: URL slug (auto-generated, e.g., "terms-of-use")
   - **Type**: Select page type (terms, privacy, cookies, other)
   - **Content**: Use rich text editor for page content
   - **Effective Date**: When this version becomes effective
   - **SEO**: Optional meta title and description overrides

### Accessing Legal Pages

- Direct routes: `/legal/terms`, `/legal/privacy`, `/legal/cookies`
- Dynamic route: `/legal/{slug}` for any legal page
- Index: `/legal` lists all available legal documents

### Footer Links

Footer component automatically links to legal pages:

```tsx
<Link href="/legal/terms">Terms of Service</Link>
<Link href="/legal/privacy">Privacy Policy</Link>
<Link href="/legal/cookies">Cookies</Link>
```

## Rich Text Formatting

The Lexical editor in PayloadCMS supports:

- **Headings** (H1-H6) - Auto-generates table of contents
- **Paragraphs** - Standard body text
- **Lists** - Ordered and unordered
- **Links** - Internal and external
- **Emphasis** - Bold, italic, underline, strikethrough
- **Code** - Inline and code blocks
- **Quotes** - Blockquotes
- **Tables** - Data tables
- **Horizontal rules** - Visual separators

## Error Handling

- Returns 404 if legal page not found
- Graceful fallback if PayloadCMS not configured
- Error logging for debugging
- Empty state on index page if no legal pages exist

## Performance

- **SSG**: Pages generated at build time
- **Caching**: API responses cached for 28 days
- **Revalidation**: ISR updates every 24 hours
- **No client-side fetching**: All data fetched server-side

## Accessibility

- Semantic HTML structure
- Proper heading hierarchy
- ARIA labels where appropriate
- Keyboard navigation support
- High contrast ratios
- Focus indicators

## Future Enhancements

Potential improvements:

1. Version history display
2. PDF download functionality
3. Print-optimized layouts
4. Multi-language support
5. Change notifications
6. Acceptance tracking for logged-in users

## Related Files

- `collections/LegalPages.ts` - PayloadCMS collection definition
- `components/layout/Footer.tsx` - Footer with legal links
- `app/globals.css` - Prose styles for content

## Testing

Before deployment, verify:

1. All legal pages build successfully
2. Table of contents links work
3. Dates display correctly
4. Rich text renders properly
5. SEO metadata is correct
6. Footer links are correct
7. Dark mode works
8. Mobile responsive

## Notes

- Legal pages use PayloadCMS as the single source of truth
- Content rarely changes, so aggressive caching is appropriate
- SSG ensures fast page loads and good SEO
- Revalidation ensures content stays up-to-date without rebuilds
