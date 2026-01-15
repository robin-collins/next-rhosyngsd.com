# Privacy-Focused Analytics

This project uses [Umami](https://umami.is/) for privacy-focused, GDPR-compliant analytics without cookies.

## Features

- **Cookie-free tracking** - No cookies, no consent banners needed
- **GDPR compliant** - Respects user privacy by design
- **Self-hosted** - Full control over your data
- **Lightweight** - Minimal performance impact
- **Optional** - Can be completely disabled via environment variable

## Quick Start

### 1. Enable Analytics

Set the required environment variables in your `.env` file:

```bash
# Enable analytics
NEXT_PUBLIC_UMAMI_ENABLED=true

# Get this from Umami dashboard after creating a website
NEXT_PUBLIC_UMAMI_WEBSITE_ID=your_website_id_here

# Generate with: openssl rand -hex 32
UMAMI_APP_SECRET=your_random_32_char_secret_here
```

### 2. Start Umami (Self-hosted)

Start the analytics service with Docker Compose:

```bash
# Start with analytics profile
docker-compose --profile analytics up -d

# Or start all services
docker-compose --profile analytics up -d
```

Umami will be available at `http://localhost:3000` (internal).

### 3. Create Website in Umami

1. Log into Umami (default credentials: `admin` / `umami`)
2. Go to Settings > Websites > Add Website
3. Enter your domain: `rhosyngsd.com`
4. Copy the Website ID
5. Update `NEXT_PUBLIC_UMAMI_WEBSITE_ID` in `.env`

### 4. Configure Reverse Proxy (Production)

For production, configure your reverse proxy (nginx, Caddy, etc.) to proxy `/analytics` to Umami:

**Nginx example:**

```nginx
location /analytics/ {
    proxy_pass http://umami:3000/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

**Caddy example:**

```caddy
handle /analytics/* {
    reverse_proxy umami:3000
}
```

## Usage

### Automatic Page Views

Page views are tracked automatically. No code required.

### Custom Events

Use the helper functions to track custom events:

```typescript
import {
  trackEvent,
  trackDogProfile,
  trackSearch,
  trackContactForm,
} from "@/lib/analytics";

// Track dog profile view
trackDogProfile("12345", "Rex vom Haus Example");

// Track search
trackSearch("german shepherd", { filter: "stud-dogs" }, 42);

// Track contact form
trackContactForm("submit", { reason: "puppy-inquiry" });

// Track custom event
trackEvent("newsletter-subscribe", { source: "footer" });
```

### Available Event Helpers

#### Dog Profile Events

```typescript
import { trackDogProfile, trackEvent, AnalyticsEvents } from "@/lib/analytics";

// Track profile view
trackDogProfile("123", "Rex vom Haus");

// Track pedigree expansion
trackEvent(AnalyticsEvents.DOG_PEDIGREE_EXPAND, {
  dogId: "123",
  generation: 3,
});

// Track linebreeding calculation
trackEvent(AnalyticsEvents.DOG_LINEBREEDING_VIEW, {
  dogId: "123",
  coefficient: 12.5,
});
```

#### Search Events

```typescript
import { trackSearch, trackEvent, AnalyticsEvents } from "@/lib/analytics";

// Track search query
trackSearch("german shepherd", { type: "stud-dogs", country: "DE" }, 42);

// Track filter application
trackEvent(AnalyticsEvents.SEARCH_FILTER_APPLY, {
  filter: "country",
  value: "DE",
});

// Track result click
trackEvent(AnalyticsEvents.SEARCH_RESULT_CLICK, {
  position: 3,
  dogId: "123",
});
```

#### Contact Form Events

```typescript
import { trackContactForm } from "@/lib/analytics";

// Track form view
trackContactForm("view");

// Track form submission
trackContactForm("submit", { inquiryType: "puppy" });

// Track successful submission
trackContactForm("success", { inquiryType: "puppy" });
```

## Configuration Options

### Environment Variables

| Variable                       | Required | Default                | Description                     |
| ------------------------------ | -------- | ---------------------- | ------------------------------- |
| `NEXT_PUBLIC_UMAMI_ENABLED`    | No       | `true`                 | Enable/disable analytics        |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | Yes      | -                      | Website ID from Umami dashboard |
| `NEXT_PUBLIC_UMAMI_SCRIPT_URL` | No       | `/analytics/script.js` | URL to tracking script          |
| `NEXT_PUBLIC_UMAMI_DOMAINS`    | No       | `rhosyngsd.com`        | Domains to track                |
| `UMAMI_DB`                     | No       | `umami`                | Umami database name             |
| `UMAMI_APP_SECRET`             | Yes      | -                      | Secret for Umami app            |

### Disabling Analytics

To completely disable analytics:

```bash
NEXT_PUBLIC_UMAMI_ENABLED=false
```

Or simply don't set `NEXT_PUBLIC_UMAMI_WEBSITE_ID`.

## Integration Examples

### Dog Profile Page

```typescript
// app/dogs/[id]/page.tsx
import { trackDogProfile } from '@/lib/analytics';
import { useEffect } from 'react';

export default function DogProfilePage({ params }) {
  const dog = await getDog(params.id);

  useEffect(() => {
    trackDogProfile(dog.id, dog.name, {
      isStudDog: dog.is_stud_dog,
      birthYear: new Date(dog.birth_date).getFullYear(),
    });
  }, [dog]);

  return <div>...</div>;
}
```

### Search Component

```typescript
// components/search/SearchForm.tsx
import { trackSearch } from '@/lib/analytics';

function SearchForm() {
  const handleSearch = (query: string, filters: Filters) => {
    const results = await searchDogs(query, filters);

    // Track the search
    trackSearch(query, filters, results.length);

    return results;
  };

  return <form onSubmit={handleSearch}>...</form>;
}
```

### Contact Form

```typescript
// components/ContactForm.tsx
import { trackContactForm } from '@/lib/analytics';
import { useEffect } from 'react';

function ContactForm() {
  useEffect(() => {
    trackContactForm('view');
  }, []);

  const handleSubmit = async (data: FormData) => {
    trackContactForm('submit', {
      inquiryType: data.inquiryType
    });

    const result = await sendContactForm(data);

    if (result.success) {
      trackContactForm('success', {
        inquiryType: data.inquiryType
      });
    }
  };

  return <form onSubmit={handleSubmit}>...</form>;
}
```

## Privacy Compliance

Umami is designed to be privacy-focused and GDPR compliant:

- **No cookies** - All tracking is done without cookies
- **No personal data** - IP addresses are anonymized
- **No cross-site tracking** - Only tracks activity on your domain
- **Data ownership** - You own and control all data
- **No consent required** - Cookie-free tracking doesn't require consent banners

## Troubleshooting

### Analytics not working

1. **Check if analytics is enabled:**

   ```typescript
   import { isAnalyticsEnabled } from "@/lib/analytics";
   console.log("Analytics enabled:", isAnalyticsEnabled());
   ```

2. **Check browser console for errors:**
   Open DevTools and look for analytics-related warnings

3. **Verify Umami is running:**

   ```bash
   docker-compose ps umami
   ```

4. **Check environment variables:**
   Ensure `NEXT_PUBLIC_UMAMI_WEBSITE_ID` is set correctly

### Script not loading

- Verify reverse proxy configuration
- Check `NEXT_PUBLIC_UMAMI_SCRIPT_URL` is correct
- Ensure Umami container is healthy
- Check browser network tab for 404 errors

### Events not showing in dashboard

- Wait a few minutes - there may be a delay
- Check that events are being sent in browser DevTools > Network
- Verify website ID matches the one in Umami dashboard
- Ensure domain matches `NEXT_PUBLIC_UMAMI_DOMAINS`

## Alternative: External Umami Instance

Instead of self-hosting, you can use Umami Cloud or another hosted instance:

```bash
# Use external Umami instance
NEXT_PUBLIC_UMAMI_ENABLED=true
NEXT_PUBLIC_UMAMI_WEBSITE_ID=your_website_id
NEXT_PUBLIC_UMAMI_SCRIPT_URL=https://analytics.yourdomain.com/script.js
NEXT_PUBLIC_UMAMI_DOMAINS=rhosyngsd.com
```

Remove or disable the `umami` service in `docker-compose.yml` if not self-hosting.

## Resources

- [Umami Documentation](https://umami.is/docs)
- [Umami GitHub](https://github.com/umami-software/umami)
- [GDPR Compliance Guide](https://umami.is/docs/guides/gdpr-compliance)
- [API Reference](https://umami.is/docs/api)
