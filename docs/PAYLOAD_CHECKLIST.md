# PayloadCMS Integration Checklist

## Installation Status

### ✅ Completed

- [x] Created `payload.config.ts` with PostgreSQL adapter and Lexical editor
- [x] Created 10 collection definitions in `/collections/`
  - [x] Users.ts (admin authentication)
  - [x] Media.ts (image storage)
  - [x] Articles.ts (breed articles)
  - [x] AboutPages.ts (about section)
  - [x] News.ts (announcements)
  - [x] FAQCategories.ts (FAQ categories)
  - [x] FAQEntries.ts (FAQ Q&A)
  - [x] Encyclopedia.ts (glossary)
  - [x] ForSale.ts (sale listings)
  - [x] LegalPages.ts (legal documents)
- [x] Created Next.js route handlers
  - [x] Admin panel at `app/(payload)/admin/[[...segments]]/page.tsx`
  - [x] API routes at `app/(payload)/api/[...slug]/route.ts`
- [x] Updated `next.config.ts` with PayloadCMS integration
- [x] Updated `tsconfig.json` with `@payload-config` alias
- [x] Updated `package.json` with PayloadCMS scripts
- [x] Updated `.gitignore` for uploads and generated types
- [x] Created comprehensive documentation
  - [x] PAYLOAD_SETUP.md
  - [x] INTEGRATION_SUMMARY.md
  - [x] PAYLOAD_CHECKLIST.md (this file)

### ⏳ Next Steps (Required)

- [ ] **Install dependencies** (REQUIRED FIRST)

  ```bash
  cd /home/tech/projects/rhosyngsd.com
  pnpm add payload @payloadcms/next @payloadcms/richtext-lexical @payloadcms/db-postgres
  ```

- [ ] **Verify environment variables in `.env`**

  ```bash
  DATABASE_URL=postgresql://rhosyn:password@postgres:5432/rhosyngsd
  PAYLOAD_SECRET=<generate-secure-32-char-string>
  PAYLOAD_PUBLIC_SERVER_URL=https://rhosyngsd.com
  ```

- [ ] **Create uploads directory**

  ```bash
  mkdir -p uploads
  chmod 755 uploads
  ```

- [ ] **Start development server**

  ```bash
  pnpm dev
  ```

- [ ] **Create first admin user**
  - Navigate to `http://localhost:3000/admin`
  - Complete registration form
  - Set role to "admin"

- [ ] **Generate TypeScript types**

  ```bash
  pnpm generate:types
  ```

- [ ] **Test admin panel**
  - Verify all collections appear in sidebar
  - Test creating a media item
  - Test creating an article
  - Test rich text editor

- [ ] **Test API endpoints**

  ```bash
  # Test public endpoint
  curl http://localhost:3000/api/articles

  # Should return empty array or articles if any exist
  ```

### 📋 Verification Commands

```bash
# Check if dependencies are installed
pnpm list payload @payloadcms/next @payloadcms/richtext-lexical @payloadcms/db-postgres

# Type check
pnpm type-check

# Build test
pnpm build

# Generate types
pnpm generate:types
```

## Quick Reference

### File Locations

| Purpose      | Path                                                                             |
| ------------ | -------------------------------------------------------------------------------- |
| Main config  | `/home/tech/projects/rhosyngsd.com/payload.config.ts`                            |
| Collections  | `/home/tech/projects/rhosyngsd.com/collections/*.ts`                             |
| Admin panel  | `/home/tech/projects/rhosyngsd.com/app/(payload)/admin/[[...segments]]/page.tsx` |
| API routes   | `/home/tech/projects/rhosyngsd.com/app/(payload)/api/[...slug]/route.ts`         |
| Setup guide  | `/home/tech/projects/rhosyngsd.com/PAYLOAD_SETUP.md`                             |
| Full summary | `/home/tech/projects/rhosyngsd.com/INTEGRATION_SUMMARY.md`                       |

### Access URLs (after starting dev server)

| Resource         | URL                                    |
| ---------------- | -------------------------------------- |
| Admin panel      | http://localhost:3000/admin            |
| Articles API     | http://localhost:3000/api/articles     |
| News API         | http://localhost:3000/api/news         |
| Media API        | http://localhost:3000/api/media        |
| FAQ API          | http://localhost:3000/api/faq-entries  |
| Encyclopedia API | http://localhost:3000/api/encyclopedia |

### NPM Scripts

```bash
pnpm payload              # PayloadCMS CLI
pnpm generate:types       # Generate TypeScript types
pnpm dev                  # Development server
pnpm build                # Production build
```

## Common First-Time Issues

### "Cannot find module 'payload'"

**Solution**: Install dependencies first

```bash
pnpm add payload @payloadcms/next @payloadcms/richtext-lexical @payloadcms/db-postgres
```

### "Secret not provided" error

**Solution**: Set PAYLOAD_SECRET in `.env`

```bash
# Generate a secure secret (32+ characters)
openssl rand -base64 32
# Add to .env:
PAYLOAD_SECRET=<generated_secret>
```

### "Cannot connect to database"

**Solution**: Verify DATABASE_URL and ensure PostgreSQL is running

```bash
# Test connection
psql $DATABASE_URL -c "SELECT version();"
```

### TypeScript errors about @payload-config

**Solution**: Generate types after first run

```bash
pnpm generate:types
```

### Admin panel shows 404

**Solution**: Ensure development server is running

```bash
pnpm dev
# Then navigate to http://localhost:3000/admin
```

## Integration Complete! 🎉

The PayloadCMS integration is code-complete. All configuration files, collections, and route handlers are in place.

**Next step**: Install dependencies with `pnpm add payload @payloadcms/next @payloadcms/richtext-lexical @payloadcms/db-postgres`

See **PAYLOAD_SETUP.md** for detailed setup instructions and **INTEGRATION_SUMMARY.md** for complete documentation.
