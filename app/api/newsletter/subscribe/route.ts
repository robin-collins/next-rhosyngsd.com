import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query } from "@/lib/db";
import crypto from "crypto";

// Email validation schema
const subscribeSchema = z.object({
  email: z.string().email("Invalid email address").toLowerCase(),
});

// Rate limiting: Store recent subscription attempts
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 3; // Max 3 attempts per IP per window

/**
 * Check if IP address has exceeded rate limit
 */
function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const attempts = rateLimitMap.get(ip) || [];

  // Clean up old attempts
  const recentAttempts = attempts.filter(
    (timestamp) => now - timestamp < RATE_LIMIT_WINDOW,
  );

  if (recentAttempts.length >= MAX_ATTEMPTS) {
    return false; // Rate limit exceeded
  }

  // Add current attempt
  recentAttempts.push(now);
  rateLimitMap.set(ip, recentAttempts);

  return true; // Within rate limit
}

/**
 * Generate secure confirmation token
 */
function generateConfirmationToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * POST /api/newsletter/subscribe
 * Subscribe to newsletter and send confirmation email
 */
export async function POST(request: NextRequest) {
  try {
    // Get client IP address for rate limiting
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0] ||
      request.headers.get("x-real-ip") ||
      "unknown";

    // Check rate limit
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        {
          error:
            "Too many subscription attempts. Please try again in 15 minutes.",
        },
        { status: 429 },
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validation = subscribeSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0]?.message ?? "Validation error" },
        { status: 400 },
      );
    }

    const { email } = validation.data;

    // Check if email already exists
    const existingSubscribers = await query<{
      email: string;
      is_active: boolean;
    }>(
      "SELECT email, is_active FROM newsletter_subscribers WHERE LOWER(email) = $1",
      [email],
    );

    if (existingSubscribers.length > 0) {
      const subscriber = existingSubscribers[0];
      if (!subscriber) {
        return NextResponse.json(
          { error: "Database error" },
          { status: 500 },
        );
      }

      if (subscriber.is_active) {
        return NextResponse.json(
          { error: "This email is already subscribed to our newsletter." },
          { status: 400 },
        );
      } else {
        // Previously unsubscribed - allow resubscription
        const token = generateConfirmationToken();
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

        // Update existing record with new token
        await query(
          `UPDATE newsletter_subscribers
           SET confirmation_token = $1,
               confirmation_expires = $2,
               is_active = false,
               unsubscribed_at = NULL,
               ip_address = $3,
               user_agent = $4,
               subscribed_at = NOW()
           WHERE LOWER(email) = $5`,
          [token, expiresAt, ip, request.headers.get("user-agent"), email],
        );

        // Send confirmation email
        await sendConfirmationEmail(email, token);

        return NextResponse.json({
          message: "Please check your email to confirm your subscription.",
          requiresConfirmation: true,
        });
      }
    }

    // Generate confirmation token
    const token = generateConfirmationToken();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Insert new subscriber with pending status
    await query(
      `INSERT INTO newsletter_subscribers
       (email, confirmation_token, confirmation_expires, is_active, subscribed_at, ip_address, user_agent)
       VALUES ($1, $2, $3, false, NOW(), $4, $5)`,
      [email, token, expiresAt, ip, request.headers.get("user-agent")],
    );

    // Send confirmation email
    await sendConfirmationEmail(email, token);

    return NextResponse.json({
      message: "Please check your email to confirm your subscription.",
      requiresConfirmation: true,
    });
  } catch (error) {
    console.error("Newsletter subscription error:", error);
    return NextResponse.json(
      {
        error:
          "An error occurred while processing your subscription. Please try again.",
      },
      { status: 500 },
    );
  }
}

/**
 * Send confirmation email to subscriber
 */
async function sendConfirmationEmail(
  email: string,
  token: string,
): Promise<void> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://rhosyngsd.com";
  const confirmationUrl = `${baseUrl}/api/newsletter/confirm?token=${token}`;

  // Import email functions dynamically to avoid issues with edge runtime
  const { sendEmail } = await import("@/lib/email/client");
  const {
    generateNewsletterConfirmationText,
    generateNewsletterConfirmationHtml,
    getNewsletterConfirmationSubject,
  } = await import("@/lib/email/templates/newsletter-confirmation");

  const data = { confirmationUrl };

  await sendEmail({
    to: email,
    subject: getNewsletterConfirmationSubject(),
    text: generateNewsletterConfirmationText(data),
    html: generateNewsletterConfirmationHtml(data),
  });
}
