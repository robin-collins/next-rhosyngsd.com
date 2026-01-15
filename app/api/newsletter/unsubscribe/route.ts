import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query } from "@/lib/db";
import crypto from "crypto";

// Validation schemas
const unsubscribeByEmailSchema = z.object({
  email: z.string().email("Invalid email address").toLowerCase(),
});

const unsubscribeByTokenSchema = z.object({
  token: z.string().min(1, "Token is required"),
});

/**
 * Generate unsubscribe token from email
 */
function generateUnsubscribeToken(email: string): string {
  const hash = crypto.createHash("sha256");
  hash.update(email + (process.env.UNSUBSCRIBE_SECRET || "default-secret"));
  return hash.digest("hex");
}

/**
 * POST /api/newsletter/unsubscribe
 * Unsubscribe from newsletter by email or token
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Check if request is by email or token
    if (body.token) {
      return await handleTokenUnsubscribe(body.token);
    } else if (body.email) {
      return await handleEmailUnsubscribe(body.email);
    } else {
      return NextResponse.json(
        { error: "Email or token is required" },
        { status: 400 },
      );
    }
  } catch (error) {
    console.error("Unsubscribe error:", error);
    return NextResponse.json(
      {
        error:
          "An error occurred while processing your request. Please try again.",
      },
      { status: 500 },
    );
  }
}

/**
 * Handle unsubscribe by email
 */
async function handleEmailUnsubscribe(email: string) {
  // Validate email
  const validation = unsubscribeByEmailSchema.safeParse({ email });
  if (!validation.success) {
    return NextResponse.json(
      { error: validation.error.issues[0]?.message ?? "Validation error" },
      { status: 400 },
    );
  }

  const validatedEmail = validation.data.email;

  // Check if subscriber exists
  const subscribers = await query<{ email: string; is_active: boolean }>(
    "SELECT email, is_active FROM newsletter_subscribers WHERE LOWER(email) = $1",
    [validatedEmail],
  );

  if (subscribers.length === 0) {
    return NextResponse.json(
      { error: "This email address is not subscribed to our newsletter." },
      { status: 404 },
    );
  }

  const subscriber = subscribers[0];
  if (!subscriber) {
    return NextResponse.json(
      { error: "This email address is not subscribed to our newsletter." },
      { status: 404 },
    );
  }

  if (!subscriber.is_active) {
    return NextResponse.json(
      { message: "This email address is already unsubscribed." },
      { status: 200 },
    );
  }

  // Unsubscribe the user
  await query(
    `UPDATE newsletter_subscribers
     SET is_active = false,
         unsubscribed_at = NOW()
     WHERE LOWER(email) = $1`,
    [validatedEmail],
  );

  return NextResponse.json({
    message: "You have been successfully unsubscribed from our newsletter.",
  });
}

/**
 * Handle unsubscribe by token
 */
async function handleTokenUnsubscribe(token: string) {
  // Validate token
  const validation = unsubscribeByTokenSchema.safeParse({ token });
  if (!validation.success) {
    return NextResponse.json(
      { error: validation.error.issues[0]?.message ?? "Validation error" },
      { status: 400 },
    );
  }

  // Get all active subscribers and check token match
  const subscribers = await query<{ email: string; is_active: boolean }>(
    "SELECT email, is_active FROM newsletter_subscribers WHERE is_active = true",
  );

  let matchedEmail: string | null = null;

  for (const subscriber of subscribers) {
    const expectedToken = generateUnsubscribeToken(subscriber.email);
    if (expectedToken === token) {
      matchedEmail = subscriber.email;
      break;
    }
  }

  if (!matchedEmail) {
    return NextResponse.json(
      { error: "Invalid or expired unsubscribe link." },
      { status: 404 },
    );
  }

  // Unsubscribe the user
  await query(
    `UPDATE newsletter_subscribers
     SET is_active = false,
         unsubscribed_at = NOW()
     WHERE LOWER(email) = $1`,
    [matchedEmail],
  );

  return NextResponse.json({
    message: "You have been successfully unsubscribed from our newsletter.",
  });
}

/**
 * GET /api/newsletter/unsubscribe?email=xxx
 * Generate unsubscribe token for email (for generating unsubscribe links)
 * This endpoint is for internal use only (e.g., when generating newsletter emails)
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email");

  if (!email) {
    return NextResponse.json(
      { error: "Email parameter is required" },
      { status: 400 },
    );
  }

  const token = generateUnsubscribeToken(email.toLowerCase());
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://rhosyngsd.com";
  const unsubscribeUrl = `${baseUrl}/newsletter/unsubscribe?token=${token}`;

  return NextResponse.json({
    token,
    unsubscribeUrl,
  });
}
