# Email System Integration Guide

Quick guide for integrating the email system into your Next.js application.

## Step 1: Install Dependencies

```bash
pnpm add nodemailer
pnpm add -D @types/nodemailer
```

## Step 2: Configure Environment Variables

Copy the settings from `.env.example` to your `.env.local` file and fill in your SMTP details:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-specific-password
SMTP_FROM=noreply@rhosyngsd.com
```

## Step 3: Verify Connection on Startup

Add this to your application initialization (e.g., in a startup script or middleware):

```typescript
// app/api/health/route.ts or similar
import { verifyEmailConnection } from "@/lib/email";

export async function GET() {
  const emailOk = await verifyEmailConnection();
  return Response.json({ email: emailOk ? "ok" : "failed" });
}
```

## Step 4: Contact Form API Route

Create an API route for the contact form with email verification:

```typescript
// app/api/contact/verify/route.ts
import { NextRequest, NextResponse } from "next/server";
import {
  sendVerificationEmail,
  generateVerificationCode,
  getVerificationExpiry,
} from "@/lib/email";
import { db } from "@/lib/db"; // Your database client

export async function POST(req: NextRequest) {
  try {
    const { email, name, phone, message } = await req.json();

    // Generate verification code
    const code = generateVerificationCode();
    const expiresAt = getVerificationExpiry();

    // Store in database
    await db.query(
      `INSERT INTO email_verifications (email, code, contact_name, contact_phone, contact_message, expires_at, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [email, code, name, phone, message, expiresAt, req.ip],
    );

    // Send verification email
    await sendVerificationEmail(email, code);

    return NextResponse.json({
      success: true,
      message: "Verification code sent",
    });
  } catch (error) {
    console.error("Verification error:", error);
    return NextResponse.json(
      { error: "Failed to send verification code" },
      { status: 500 },
    );
  }
}
```

```typescript
// app/api/contact/submit/route.ts
import { NextRequest, NextResponse } from "next/server";
import { sendContactNotification } from "@/lib/email";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { email, code } = await req.json();

    // Verify code
    const result = await db.query(
      `SELECT * FROM email_verifications
       WHERE email = $1 AND code = $2 AND verified = FALSE AND expires_at > NOW()`,
      [email, code],
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: "Invalid or expired code" },
        { status: 400 },
      );
    }

    const verification = result.rows[0];

    // Mark as verified
    await db.query(
      `UPDATE email_verifications SET verified = TRUE, verified_at = NOW() WHERE id = $1`,
      [verification.id],
    );

    // Send contact notification to admin
    await sendContactNotification(
      {
        name: verification.contact_name,
        email: verification.email,
        phone: verification.contact_phone,
        message: verification.contact_message,
        submittedAt: new Date(),
        ipAddress: verification.ip_address,
      },
      process.env.ADMIN_EMAIL || "admin@rhosyngsd.com",
    );

    return NextResponse.json({
      success: true,
      message: "Message sent successfully",
    });
  } catch (error) {
    console.error("Contact submission error:", error);
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 },
    );
  }
}
```

## Step 5: Newsletter API Route

```typescript
// app/api/newsletter/send/route.ts
import { NextRequest, NextResponse } from "next/server";
import { sendNewsletter } from "@/lib/email";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    // Authenticate admin user here
    // ...

    const { subject, content, preheader } = await req.json();

    // Get active subscribers
    const result = await db.query(
      `SELECT email FROM newsletter_subscribers WHERE is_active = TRUE`,
    );
    const subscribers = result.rows.map((row) => row.email);

    // Generate unsubscribe URL (you'll need to implement token generation)
    const unsubscribeUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/unsubscribe?token=REPLACE_WITH_TOKEN`;

    // Send newsletter
    await sendNewsletter(subscribers, {
      subject,
      content,
      preheader,
      unsubscribeUrl,
    });

    return NextResponse.json({
      success: true,
      message: `Newsletter sent to ${subscribers.length} subscribers`,
    });
  } catch (error) {
    console.error("Newsletter error:", error);
    return NextResponse.json(
      { error: "Failed to send newsletter" },
      { status: 500 },
    );
  }
}
```

## Step 6: Environment Variable for Admin Email

Add to your `.env.local`:

```env
ADMIN_EMAIL=admin@rhosyngsd.com
```

## Rate Limiting

Consider adding rate limiting to prevent abuse:

```typescript
// lib/rate-limit.ts
import { NextRequest } from "next/server";

const rateLimits = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(
  req: NextRequest,
  maxRequests = 3,
  windowMs = 15 * 60 * 1000,
) {
  const ip = req.ip || "unknown";
  const now = Date.now();

  const limit = rateLimits.get(ip);

  if (!limit || now > limit.resetAt) {
    rateLimits.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (limit.count >= maxRequests) {
    return false;
  }

  limit.count++;
  return true;
}
```

Use in your API routes:

```typescript
if (!checkRateLimit(req)) {
  return NextResponse.json({ error: "Too many requests" }, { status: 429 });
}
```

## Testing

Test the email system:

```typescript
// scripts/test-email.ts
import { sendTestEmail } from "@/lib/email";

async function main() {
  await sendTestEmail("your-email@example.com");
  console.log("Test email sent!");
}

main();
```

Run with:

```bash
tsx scripts/test-email.ts
```

## Database Schema

Ensure you have the required tables (from `reference/schema.sql`):

```sql
-- Email verifications table
CREATE TABLE email_verifications (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  code CHAR(6) NOT NULL,
  verified BOOLEAN DEFAULT FALSE,
  contact_name VARCHAR(255),
  contact_phone VARCHAR(50),
  contact_message TEXT,
  ip_address INET,
  attempts INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  verified_at TIMESTAMPTZ
);

-- Newsletter subscribers table
CREATE TABLE newsletter_subscribers (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  subscribed_at TIMESTAMPTZ DEFAULT NOW(),
  unsubscribed_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE,
  ip_address INET,
  user_agent TEXT
);
```

## Production Checklist

- [ ] Install nodemailer: `pnpm add nodemailer @types/nodemailer`
- [ ] Configure SMTP credentials in `.env.local`
- [ ] Test email connection with `sendTestEmail()`
- [ ] Set up rate limiting on contact form
- [ ] Add admin email to environment variables
- [ ] Create database tables for email_verifications and newsletter_subscribers
- [ ] Implement unsubscribe functionality with secure tokens
- [ ] Set up email monitoring and alerts
- [ ] Configure SPF/DKIM/DMARC DNS records
- [ ] Test contact form end-to-end
- [ ] Test newsletter sending with small batch first

## Troubleshooting

**Gmail users**: Generate an app-specific password at https://myaccount.google.com/apppasswords

**"Authentication failed"**: Check username/password, ensure 2FA isn't blocking

**Connection timeouts**: Verify firewall allows SMTP port (587 or 465)

**Rate limiting errors**: Reduce batch size or increase delay between batches

For more details, see [README.md](./README.md).
