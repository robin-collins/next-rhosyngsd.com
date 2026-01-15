import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query } from "@/lib/db";
import {
  sendVerificationEmail,
  generateVerificationCode,
  getVerificationExpiry,
} from "@/lib/email";
import {
  checkRateLimit,
  RATE_LIMITS,
  getRateLimitKey,
  createRateLimitResponse,
  addRateLimitHeaders,
} from "@/lib/rate-limit";

// Resend request schema
const resendRequestSchema = z.object({
  email: z.string().email(),
});

/**
 * POST /api/contact/resend
 * Resend verification code to email
 */
export async function POST(request: NextRequest) {
  try {
    // Rate limiting check (use verification rate limit)
    const rateLimitKey = getRateLimitKey(request, "verification");
    const rateLimitResult = await checkRateLimit(
      rateLimitKey,
      RATE_LIMITS.verification,
    );

    if (!rateLimitResult.allowed) {
      return createRateLimitResponse(
        rateLimitResult,
        "Too many resend requests. Please try again later.",
      );
    }

    // Parse and validate request
    const body = await request.json();
    const { email } = resendRequestSchema.parse(body);

    // Find the most recent unverified submission for this email
    const records = await query<{
      id: number;
      email: string;
      contact_name: string;
      contact_phone: string;
      contact_message: string;
      ip_address: string;
      created_at: Date;
    }>(
      `SELECT id, email, contact_name, contact_phone, contact_message, ip_address, created_at
       FROM email_verifications
       WHERE email = $1
       AND verified = FALSE
       AND expires_at > NOW()
       ORDER BY created_at DESC
       LIMIT 1`,
      [email],
    );

    if (records.length === 0) {
      return NextResponse.json(
        {
          error:
            "No pending verification found for this email. Please submit the form again.",
        },
        { status: 404 },
      );
    }

    const verification = records[0];
    if (!verification) {
      return NextResponse.json(
        {
          error:
            "No pending verification found for this email. Please submit the form again.",
        },
        { status: 404 },
      );
    }

    // Generate new verification code
    const newCode = generateVerificationCode();
    const newExpiresAt = getVerificationExpiry();

    // Update the verification record with new code and expiry
    await query(
      `UPDATE email_verifications
       SET code = $1,
           expires_at = $2,
           attempts = 0
       WHERE id = $3`,
      [newCode, newExpiresAt, verification.id],
    );

    // Send new verification email
    try {
      await sendVerificationEmail(email, newCode);
    } catch (emailError) {
      console.error("Failed to send verification email:", emailError);
      throw new Error("Failed to send verification email. Please try again.");
    }

    // Return success response with rate limit headers
    const response = NextResponse.json({
      success: true,
      message: "Verification code resent. Please check your inbox.",
    });

    return addRateLimitHeaders(response, rateLimitResult);
  } catch (error) {
    console.error("Resend verification error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: "Invalid email address",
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
