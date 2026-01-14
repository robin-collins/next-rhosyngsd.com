# Email System

SMTP-based email system for rhosyngsd.com supporting contact forms, email verification, and newsletters.

## Installation

First, install the required dependency:

```bash
pnpm add nodemailer
pnpm add -D @types/nodemailer
```

## Configuration

Configure SMTP settings in your `.env` file:

```env
# Required
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your_smtp_username
SMTP_PASS=your_smtp_password
SMTP_FROM=noreply@rhosyngsd.com

# Optional
EMAIL_VERIFICATION_CODE_LENGTH=6
EMAIL_VERIFICATION_EXPIRY_MINUTES=30
```

## Usage

### Verification Emails

Send a 6-digit verification code for contact form validation:

```typescript
import { sendVerificationEmail, generateVerificationCode } from '@/lib/email';

const code = generateVerificationCode(); // "123456"
await sendVerificationEmail('user@example.com', code);
```

### Contact Form Notifications

Send contact form submissions to administrators:

```typescript
import { sendContactNotification } from '@/lib/email';

await sendContactNotification(
  {
    name: 'John Doe',
    email: 'john@example.com',
    phone: '555-1234',
    message: 'I am interested in your puppies...',
    submittedAt: new Date(),
    ipAddress: req.socket.remoteAddress,
  },
  'admin@rhosyngsd.com'
);
```

### Newsletter

Send newsletters to multiple subscribers:

```typescript
import { sendNewsletter } from '@/lib/email';

await sendNewsletter(
  ['subscriber1@example.com', 'subscriber2@example.com'],
  {
    subject: 'Monthly Newsletter - January 2026',
    preheader: 'News from Rhosyn German Shepherds',
    content: '<h2>Welcome</h2><p>This month we have exciting news...</p>',
    unsubscribeUrl: 'https://rhosyngsd.com/unsubscribe?token=xxx',
  }
);
```

### Testing Configuration

Verify your SMTP setup:

```typescript
import { sendTestEmail, verifyEmailConnection } from '@/lib/email';

// Quick verification
const isValid = await verifyEmailConnection();

// Send test email
await sendTestEmail('admin@rhosyngsd.com');
```

## API Reference

### Core Functions

#### `sendVerificationEmail(email, code)`

Sends a 6-digit verification code to a user.

- **email**: Recipient email address
- **code**: 6-digit code (generate with `generateVerificationCode()`)

#### `sendContactNotification(formData, adminEmail)`

Sends contact form submission to administrators.

- **formData**: Object with `name`, `email`, `phone`, `message`, `submittedAt`, `ipAddress`
- **adminEmail**: Admin email(s) - string or array of strings

#### `sendNewsletter(subscribers, content, batchSize?)`

Sends newsletter to multiple subscribers.

- **subscribers**: Array of email addresses
- **content**: Object with `subject`, `preheader`, `content`, `unsubscribeUrl`
- **batchSize**: Emails per batch (default: 50)

#### `generateVerificationCode()`

Generates a random 6-digit code.

Returns: `string`

#### `getVerificationExpiry()`

Calculates expiry timestamp for verification codes.

Returns: `Date`

### Utilities

#### `verifyEmailConnection()`

Tests SMTP connection. Call on application startup.

Returns: `Promise<boolean>`

#### `sendEmail(options)`

Low-level email sending. Use specific functions above instead.

## Error Handling

All email functions throw errors on failure. Wrap in try-catch:

```typescript
try {
  await sendVerificationEmail(email, code);
} catch (error) {
  console.error('Failed to send verification email:', error);
  // Handle error appropriately
}
```

## Email Templates

All templates include:
- Professional HTML version with responsive design
- Plain text fallback
- Consistent branding for Rhosyn German Shepherds

Templates are located in `lib/email/templates/`:
- `verification.ts` - Verification code emails
- `contact.ts` - Contact form notifications
- `newsletter.ts` - Newsletter emails

## Rate Limiting

The SMTP client includes built-in rate limiting:
- Max 5 messages per second
- Connection pooling for performance
- Automatic retry on transient failures

For newsletter sending, emails are sent in batches (default: 50 per batch) with delays between batches.

## Security

- Environment variables for sensitive credentials
- Zod validation for configuration
- HTML escaping in all templates
- Rate limiting to prevent abuse
- Reply-to headers for contact forms

## Development

Verify configuration on startup:

```typescript
// In your app initialization
import { verifyEmailConnection } from '@/lib/email';

await verifyEmailConnection();
```

## Troubleshooting

### "Email configuration error"

Check that all required environment variables are set:
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS` or `SMTP_PASSWORD`
- `SMTP_FROM`

### "Email delivery failed"

- Verify SMTP credentials are correct
- Check firewall/network allows SMTP port
- Ensure SMTP server allows sending from your IP
- Review SMTP server logs

### Connection timeouts

- Try different SMTP ports (587 for STARTTLS, 465 for SSL)
- Some providers require app-specific passwords (Gmail, Outlook)
- Check if 2FA is enabled on your email account

## Production Recommendations

1. Use a dedicated SMTP service (SendGrid, Mailgun, AWS SES)
2. Set up SPF, DKIM, and DMARC records
3. Monitor email delivery rates
4. Implement email queue for high volume
5. Log all email sending attempts
6. Set up alerts for delivery failures
