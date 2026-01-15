import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query } from "@/lib/db";
import { sendContactNotification } from "@/lib/email";
import type { ContactFormData } from "@/lib/email";
import {
  checkRateLimit,
  RATE_LIMITS,
  getRateLimitKey,
  createRateLimitResponse,
  addRateLimitHeaders,
} from "@/lib/rate-limit";

// Verification request schema
const verificationRequestSchema = z.object({
  email: z.string().email(),
  code: z
    .string()
    .length(6)
    .regex(/^\d{6}$/, "Code must be 6 digits"),
});

// Admin email for contact notifications
const ADMIN_EMAIL =
  process.env.CONTACT_EMAIL || process.env.ADMIN_EMAIL || "admin@rhosyngsd.com";

/**
 * POST /api/contact/verify
 * Verify email code and send contact notification to site owner
 */
export async function POST(request: NextRequest) {
  try {
    // Rate limiting check (higher limit for verification attempts)
    const rateLimitKey = getRateLimitKey(request, "verification");
    const rateLimitResult = await checkRateLimit(
      rateLimitKey,
      RATE_LIMITS.verification,
    );

    if (!rateLimitResult.allowed) {
      return createRateLimitResponse(
        rateLimitResult,
        "Too many verification attempts. Please try again later.",
      );
    }

    // Parse and validate request
    const body = await request.json();
    const { email, code } = verificationRequestSchema.parse(body);

    // Lookup verification record
    const records = await query<{
      id: number;
      email: string;
      code: string;
      verified: boolean;
      contact_name: string;
      contact_phone: string;
      contact_message: string;
      ip_address: string;
      attempts: number;
      created_at: Date;
      expires_at: Date;
    }>(
      `SELECT * FROM email_verifications
       WHERE email = $1
       AND code = $2
       AND verified = FALSE
       ORDER BY created_at DESC
       LIMIT 1`,
      [email, code],
    );

    if (records.length === 0) {
      return NextResponse.json(
        {
          error: "Invalid or expired verification code",
        },
        { status: 400 },
      );
    }

    const verification = records[0];
    if (!verification) {
      return NextResponse.json(
        {
          error: "Invalid or expired verification code",
        },
        { status: 400 },
      );
    }

    // Check if code has expired
    if (new Date() > new Date(verification.expires_at)) {
      return NextResponse.json(
        {
          error: "Verification code has expired. Please submit the form again.",
        },
        { status: 400 },
      );
    }

    // Increment attempt counter
    const attempts = verification.attempts + 1;

    // Check max attempts (prevent brute force)
    if (attempts > 10) {
      return NextResponse.json(
        {
          error:
            "Too many verification attempts. Please submit the form again.",
        },
        { status: 429 },
      );
    }

    // Update verification record
    await query(
      `UPDATE email_verifications
       SET verified = TRUE,
           verified_at = NOW(),
           attempts = $1
       WHERE id = $2`,
      [attempts, verification.id],
    );

    // Prepare contact form data for email
    // Note: contact_phone field stores the subject from the form
    const contactData: ContactFormData = {
      name: verification.contact_name,
      email: verification.email,
      subject: verification.contact_phone, // Subject stored in phone field
      message: verification.contact_message,
      submittedAt: new Date(),
      ipAddress: verification.ip_address,
    };

    // Send contact notification to site owner
    try {
      await sendContactNotification(contactData, ADMIN_EMAIL);
    } catch (emailError) {
      console.error("Failed to send contact notification:", emailError);
      // Don't fail the request, user verification was successful
      // The admin can still see the submission in the database
    }

    // Return success response with rate limit headers
    const response = NextResponse.json({
      success: true,
      message: "Email verified successfully. Your message has been sent!",
    });

    return addRateLimitHeaders(response, rateLimitResult);
  } catch (error) {
    console.error("Verification error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: "Invalid verification data",
          details: error.issues,
        },
        { status: 400 },
      );
    }

    if (error instanceof Error) {
      return NextResponse.json(
        {
          error: error.message,
        },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        error: "An unexpected error occurred. Please try again.",
      },
      { status: 500 },
    );
  }
}
