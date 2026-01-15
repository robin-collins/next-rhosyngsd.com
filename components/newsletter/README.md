# Newsletter Signup Components

This directory contains the newsletter subscription components for the Rhosyn German Shepherds website.

## Components

### NewsletterSignup

Main newsletter signup component with full validation and feedback.

**Props:**

- `variant?: 'light' | 'dark'` - Color theme (default: 'light')
- `className?: string` - Additional CSS classes

**Features:**

- Email validation
- Loading states
- Success/error feedback
- Inline error messages
- Rate limiting via API
- Confirmation email workflow

**Usage:**

```tsx
import NewsletterSignup from '@/components/newsletter/NewsletterSignup';

// Light theme (for light backgrounds)
<NewsletterSignup variant="light" />

// Dark theme (for dark backgrounds)
<NewsletterSignup variant="dark" />
```

### NewsletterFooter

Compact newsletter signup for footer sections.

**Features:**

- Horizontal layout
- Compact design
- Same functionality as NewsletterSignup
- Optimized for footer placement

**Usage:**

```tsx
import NewsletterFooter from "@/components/newsletter/NewsletterFooter";

<footer className="bg-gsd-black">
  <NewsletterFooter />
</footer>;
```

## API Endpoints

### POST /api/newsletter/subscribe

Subscribe to newsletter with email confirmation.

**Request:**

```json
{
  "email": "user@example.com"
}
```

**Response (Success):**

```json
{
  "message": "Please check your email to confirm your subscription.",
  "requiresConfirmation": true
}
```

**Response (Error):**

```json
{
  "error": "This email is already subscribed to our newsletter."
}
```

**Features:**

- Email validation
- Duplicate detection
- Rate limiting (3 attempts per 15 minutes per IP)
- Sends confirmation email
- Stores subscriber with pending status

### GET /api/newsletter/confirm?token=xxx

Confirm newsletter subscription via email link.

**Parameters:**

- `token` - Confirmation token from email

**Response:**
HTML page with confirmation status

**Features:**

- Token validation
- Expiry checking (24 hours)
- Activates subscription
- Returns styled confirmation page

### POST /api/newsletter/unsubscribe

Unsubscribe from newsletter.

**Request (by email):**

```json
{
  "email": "user@example.com"
}
```

**Request (by token):**

```json
{
  "token": "abc123..."
}
```

**Response:**

```json
{
  "message": "You have been successfully unsubscribed from our newsletter."
}
```

### GET /api/newsletter/unsubscribe?email=xxx

Generate unsubscribe token (for internal use in newsletter emails).

**Parameters:**

- `email` - Subscriber email

**Response:**

```json
{
  "token": "abc123...",
  "unsubscribeUrl": "https://rhosyngsd.com/newsletter/unsubscribe?token=abc123..."
}
```

## Database Schema

### newsletter_subscribers table

```sql
CREATE TABLE newsletter_subscribers (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(255),

    -- Confirmation workflow
    confirmation_token VARCHAR(64),
    confirmation_expires TIMESTAMPTZ,
    confirmed_at TIMESTAMPTZ,

    subscribed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    unsubscribed_at TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT FALSE,

    -- Tracking
    ip_address INET,
    user_agent TEXT
);
```

## Email Templates

### Confirmation Email

Sent when a user subscribes to the newsletter.

**Template:** `/lib/email/templates/newsletter-confirmation.ts`

**Includes:**

- Confirmation link (24-hour expiry)
- Branded design matching site style
- Clear call-to-action button
- Responsive layout

## Workflow

1. **Subscription:**
   - User enters email in NewsletterSignup component
   - POST request to /api/newsletter/subscribe
   - Email validation and duplicate check
   - Generate confirmation token (64-char hex)
   - Store subscriber with is_active=false
   - Send confirmation email

2. **Confirmation:**
   - User clicks link in email
   - GET request to /api/newsletter/confirm?token=xxx
   - Validate token and expiry
   - Update is_active=true and set confirmed_at
   - Show success page

3. **Unsubscribe:**
   - User visits /newsletter/unsubscribe
   - Enters email or uses token from email
   - POST request to /api/newsletter/unsubscribe
   - Update is_active=false and set unsubscribed_at
   - Show confirmation message

## Environment Variables

Required environment variables:

```bash
# Database connection
DB_HOST=localhost
DB_PORT=5432
DB_NAME=rhosyn_gsd
DB_USER=postgres
DB_PASSWORD=your_password

# Email configuration (see /lib/email/config.ts)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=noreply@rhosyngsd.com
SMTP_PASSWORD=your_smtp_password
EMAIL_FROM=noreply@rhosyngsd.com

# Application
NEXT_PUBLIC_BASE_URL=https://rhosyngsd.com

# Unsubscribe token secret (optional, defaults to 'default-secret')
UNSUBSCRIBE_SECRET=your_random_secret_string
```

## Rate Limiting

The subscribe endpoint implements rate limiting to prevent abuse:

- **Limit:** 3 subscription attempts per IP address
- **Window:** 15 minutes
- **Storage:** In-memory (resets on server restart)
- **Response:** HTTP 429 when exceeded

For production, consider implementing persistent rate limiting using Redis or database storage.

## Security Features

1. **Token-based confirmation:** 64-character cryptographically secure tokens
2. **Expiry enforcement:** Confirmation tokens expire after 24 hours
3. **Rate limiting:** Prevents subscription spam
4. **Email validation:** Server-side validation with Zod
5. **Secure unsubscribe:** Hash-based unsubscribe tokens
6. **SQL injection protection:** Parameterized queries

## Testing

To test the newsletter feature:

1. **Start the development server:**

   ```bash
   pnpm dev
   ```

2. **Configure environment variables:**
   - Set up database connection
   - Configure SMTP settings

3. **Test subscription flow:**
   - Navigate to a page with NewsletterSignup component
   - Enter a valid email address
   - Check email for confirmation link
   - Click confirmation link
   - Verify success message

4. **Test unsubscribe flow:**
   - Navigate to /newsletter/unsubscribe
   - Enter subscribed email or use token from email
   - Verify unsubscribe confirmation

## Styling

Components use Tailwind CSS with custom design tokens from the Rhosyn style guide:

- **Colors:** Rhosyn red (#B22234), GSD colors, gold accents
- **Typography:** Cormorant Garamond (display), Montserrat (body)
- **Spacing:** Custom spacing scale
- **Transitions:** Smooth animations on interactions

Both light and dark variants are supported for flexible placement throughout the site.

## Future Enhancements

Potential improvements:

- [ ] Persistent rate limiting with Redis/ValKey
- [ ] Name field in signup form (optional)
- [ ] Newsletter preferences (frequency, topics)
- [ ] Admin dashboard for managing subscribers
- [ ] Analytics tracking (open rates, click rates)
- [ ] A/B testing for signup forms
- [ ] GDPR compliance enhancements
- [ ] Double opt-in confirmation
- [ ] Welcome email after confirmation
- [ ] Subscriber segments

## Troubleshooting

### Email not sending

Check:

- SMTP configuration in environment variables
- SMTP credentials are correct
- SMTP server allows connections from your IP
- Email service rate limits

### Confirmation link expired

- Default expiry is 24 hours
- User must request a new confirmation email
- Resubscribe with same email to get new token

### Subscriber already exists error

- Check is_active status in database
- If unsubscribed, allow resubscription
- If active, show appropriate message

### Rate limit exceeded

- Wait 15 minutes before trying again
- Check if multiple users on same IP
- Consider implementing user-based rate limiting
