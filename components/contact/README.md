# Contact Form Components

Email-verified contact form for Rhosyn German Shepherds with anti-spam protection.

## Components

### ContactForm

Main contact form component with validation and submission handling.

```tsx
import { ContactForm } from "@/components/contact";

export default function ContactPage() {
  return (
    <section className="bg-gsd-charcoal py-20">
      <div className="container mx-auto max-w-2xl px-4">
        <h1 className="mb-8 font-display text-4xl font-semibold text-text-on-dark">
          Contact Us
        </h1>
        <ContactForm />
      </div>
    </section>
  );
}
```

### VerificationModal

Modal dialog for entering 6-digit verification code. Automatically shown after form submission.

## Features

- **Zod Validation**: Client-side form validation with detailed error messages
- **Email Verification**: 6-digit code sent to user's email (15-minute expiry)
- **Rate Limiting**: IP-based rate limiting prevents spam
- **Honeypot Field**: Hidden field catches bots
- **Subject Dropdown**: Pre-defined inquiry types (General, Puppies, Stud Service, Other)
- **Accessible**: WCAG compliant with proper ARIA labels
- **Responsive**: Works on all screen sizes
- **Dark Theme**: Styled per STYLE_GUIDE dark section pattern

## API Endpoints

### POST /api/contact

Submit contact form and send verification email.

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "subject": "puppies",
  "message": "I'm interested in your upcoming litters...",
  "honeypot": ""
}
```

**Response:**

```json
{
  "success": true,
  "message": "Verification email sent. Please check your inbox."
}
```

**Rate Limit:** 5 requests per 15 minutes per IP

### POST /api/contact/verify

Verify email code and send contact notification to site owner.

**Request Body:**

```json
{
  "email": "john@example.com",
  "code": "123456"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Email verified successfully. Your message has been sent!"
}
```

**Rate Limit:** 10 requests per 5 minutes per IP

### POST /api/contact/resend

Resend verification code to email.

**Request Body:**

```json
{
  "email": "john@example.com"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Verification code resent. Please check your inbox."
}
```

## Database Schema

The contact form uses the `email_verifications` table:

```sql
CREATE TABLE email_verifications (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    code CHAR(6) NOT NULL,
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    contact_name VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(50),  -- Stores subject
    contact_message TEXT NOT NULL,
    ip_address INET NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    verified_at TIMESTAMPTZ
);
```

Note: The `contact_phone` field temporarily stores the form subject. Consider adding a dedicated `subject` column in a schema update.

## Environment Variables

```env
# Admin email for contact notifications
CONTACT_EMAIL=admin@rhosyngsd.com
# or
ADMIN_EMAIL=admin@rhosyngsd.com

# Email service configuration (see lib/email/README.md)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=noreply@rhosyngsd.com
SMTP_PASSWORD=your-password
EMAIL_FROM=noreply@rhosyngsd.com
```

## Styling

The contact form follows the STYLE_GUIDE dark section pattern:

- **Background**: `bg-gsd-charcoal` (#1a1a1a)
- **Input fields**: `bg-white/5` with `border-white/10`
- **Focus state**: `border-rhosyn-red`
- **Text**: `text-text-on-dark` with proper contrast
- **Button**: `bg-rhosyn-red` hover `bg-rhosyn-crimson`

## Accessibility

- Semantic HTML with proper labels
- ARIA attributes for error states
- Keyboard navigation support
- Screen reader friendly
- Focus management in modal
- Clear error messages

## Security

- **Rate Limiting**: IP-based limits prevent abuse
- **Honeypot**: Bot detection via hidden field
- **Input Validation**: Both client and server-side
- **SQL Injection**: Parameterized queries via pg library
- **XSS Prevention**: HTML escaping in email templates
- **CSRF**: Next.js built-in protection

## Example Usage

```tsx
// app/contact/page.tsx
import { ContactForm } from "@/components/contact";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-gsd-charcoal">
      <section className="py-20">
        <div className="container mx-auto max-w-2xl px-4">
          <div className="mb-12 text-center">
            <h1 className="mb-4 font-display text-5xl font-semibold text-text-on-dark">
              Get in Touch
            </h1>
            <p className="text-lg text-white/70">
              Have questions about our German Shepherds? We'd love to hear from
              you.
            </p>
          </div>

          <ContactForm />

          <div className="mt-8 text-center text-sm text-white/50">
            <p>We typically respond within 24-48 hours.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
```

## Future Improvements

- Add dedicated `subject` column to database schema
- Add attachment support for documents
- Implement CAPTCHA as alternative to honeypot
- Add webhook support for CRM integration
- Store successful submissions in dedicated table
- Add admin dashboard for viewing submissions
