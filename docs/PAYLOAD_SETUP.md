# PayloadCMS Integration Setup

This document describes the PayloadCMS integration for the Rhosyn German Shepherds website.

## Installation

Install the required dependencies:

```bash
pnpm add payload @payloadcms/next @payloadcms/richtext-lexical @payloadcms/db-postgres
```

## Configuration Files

### Core Configuration

- **`payload.config.ts`** - Main PayloadCMS configuration
  - PostgreSQL database adapter
  - Lexical rich text editor
  - JWT secret from environment
  - Collections configuration

### Collections

All collections are defined in `/collections/`:

| Collection     | File               | Purpose                                        |
| -------------- | ------------------ | ---------------------------------------------- |
| Users          | `Users.ts`         | Admin authentication (2-3 users)               |
| Media          | `Media.ts`         | Image storage with watermarking                |
| Articles       | `Articles.ts`      | Breed articles (health, standards, dentition)  |
| About Pages    | `AboutPages.ts`    | About Rhosyn section content                   |
| News           | `News.ts`          | News announcements since 2002                  |
| FAQ Categories | `FAQCategories.ts` | FAQ category management                        |
| FAQ Entries    | `FAQEntries.ts`    | Question and answer entries                    |
| Encyclopedia   | `Encyclopedia.ts`  | German terminology and canine anatomy glossary |
| For Sale       | `ForSale.ts`       | Puppies and dogs available for sale            |
| Legal Pages    | `LegalPages.ts`    | Terms, Privacy, Cookie policies                |

### Collection Features

#### Users Collection

- Role-based access control (admin, editor, viewer)
- Built-in authentication
- Email and password login

#### Media Collection

- Automatic image resizing (thumbnail, card, feature)
- Watermark support flag
- Supports JPEG, PNG, WebP, AVIF
- Public read access

#### Articles Collection

- Rich text content with Lexical editor
- Categories: health, standards, dentition, general
- Draft/published status
- SEO-friendly slugs
- Version history

#### News Collection

- Historical archive support
- Featured images
- Publication dates
- Draft/published workflow

#### FAQ Collections

- Category organization
- Display order management
- Rich text answers

#### Encyclopedia Collection

- Term/definition pairs
- Category grouping (German, anatomy, breeding, show, general)
- Optional pronunciation guides
- Related terms linking

#### For Sale Collection

- Multiple images per listing
- Status tracking (draft, available, reserved, sold)
- Manual links to sire/dam profiles
- Price management

#### Legal Pages Collection

- Version history (up to 50 versions)
- Effective date tracking
- Admin-only access

## Next.js Integration

### Route Handlers

- **Admin Panel**: `/app/(payload)/admin/[[...segments]]/page.tsx`
  - Accessible at `/admin`
  - Handles all admin UI routes

- **API Routes**: `/app/(payload)/api/[...slug]/route.ts`
  - REST API endpoints at `/api/*`
  - Handles GET, POST, PATCH, DELETE

### Configuration

- `next.config.ts` wrapped with `withPayload()`
- TypeScript path alias: `@payload-config` → `./payload.config.ts`

## Environment Variables

Required in `.env`:

```bash
# Database connection
DATABASE_URL=postgresql://user:password@host:port/database

# PayloadCMS secret (min 32 characters)
PAYLOAD_SECRET=your_payload_secret_key_min_32_chars

# Server URL
PAYLOAD_PUBLIC_SERVER_URL=https://rhosyngsd.com
```

## NPM Scripts

```bash
pnpm payload              # Run PayloadCMS CLI commands
pnpm generate:types       # Generate TypeScript types from collections
```

## Directory Structure

```
rhosyngsd.com/
├── app/
│   └── (payload)/
│       ├── admin/[[...segments]]/page.tsx    # Admin UI
│       └── api/[...slug]/route.ts            # REST API
├── collections/                               # Collection definitions
│   ├── Users.ts
│   ├── Media.ts
│   ├── Articles.ts
│   ├── AboutPages.ts
│   ├── News.ts
│   ├── FAQCategories.ts
│   ├── FAQEntries.ts
│   ├── Encyclopedia.ts
│   ├── ForSale.ts
│   └── LegalPages.ts
├── uploads/                                   # Media storage (gitignored)
├── payload.config.ts                          # Main config
└── payload-types.ts                           # Auto-generated types (gitignored)
```

## First Time Setup

1. Install dependencies (see above)
2. Configure environment variables
3. Run database migrations (PayloadCMS will create its tables automatically on first run)
4. Start development server: `pnpm dev`
5. Navigate to `/admin` to create first admin user
6. Generate TypeScript types: `pnpm generate:types`

## Access Control

### Public Access

- All published content (articles, news, FAQ, encyclopedia, for-sale)
- All media files

### Authenticated Access

- Create/edit content (editor role and above)
- View drafts
- Access admin panel

### Admin-Only Access

- User management
- Delete operations
- Legal pages management

## Database Schema

PayloadCMS creates its own tables in PostgreSQL:

- `payload_preferences`
- `payload_migrations`
- Collection tables (users, media, articles, etc.)
- Version history tables (for collections with versioning enabled)

## Integration with Dog Database

The PayloadCMS collections are separate from the dog database tables (`dogs`, `dog_photos`, etc.).

Links between systems:

- `dog_photos.payload_media_id` references PayloadCMS media collection
- Manual links in For Sale listings to dog profile pages (`/dogs/[slug]`)

## Next Steps

After installation:

1. Create initial admin user at `/admin`
2. Configure media upload settings
3. Import existing content from legacy system
4. Set up SMTP for email features (contact form, newsletters)
5. Configure watermarking for dog photos

## Troubleshooting

### TypeScript Errors

Run `pnpm generate:types` to regenerate PayloadCMS types.

### Database Connection Issues

Verify `DATABASE_URL` in `.env` and ensure PostgreSQL is running.

### Admin Panel Not Accessible

- Check `PAYLOAD_SECRET` is set and at least 32 characters
- Verify Next.js server is running on correct port
- Check browser console for errors

### Media Upload Failures

- Ensure `uploads/` directory exists and is writable
- Check file size limits in PayloadCMS config
- Verify mime types are allowed

## Resources

- [PayloadCMS Documentation](https://payloadcms.com/docs)
- [Next.js Integration Guide](https://payloadcms.com/docs/getting-started/nextjs)
- [Collection Configuration](https://payloadcms.com/docs/configuration/collections)
