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
  getClientIp,
} from "@/lib/rate-limit";

// Request validation schema
const contactRequestSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  subject: z.enum(["general", "puppies", "stud", "other"]),
  message: z.string().min(10).max(2000),
  honeypot: z.string().max(0), // Should be empty (bot trap)
});

/**
 * POST /api/contact
 * Submit contact form and send verification email
 */
export async function POST(request: NextRequest) {
  try {
    // Rate limiting check
    const rateLimitKey = getRateLimitKey(request, "contactForm");
    const rateLimitResult = await checkRateLimit(
      rateLimitKey,
      RATE_LIMITS.contactForm,
    );

    if (!rateLimitResult.allowed) {
      return createRateLimitResponse(
        rateLimitResult,
        "Too many contact form submissions. Please try again later.",
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedData = contactRequestSchema.parse(body);

    // Check honeypot field (bot detection)
    if (validatedData.honeypot) {
      // Silently fail for bots
      return NextResponse.json({
        success: true,
        message: "Verification email sent",
      });
    }

    // Get client IP
    const ipAddress = getClientIp(request);

    // Generate verification code
    const code = generateVerificationCode();
    const expiresAt = getVerificationExpiry();

    // Store verification data in database
    await query(
      `INSERT INTO email_verifications (
        email,
        code,
        verified,
        contact_name,
        contact_phone,
        contact_message,
        ip_address,
        attempts,
        created_at,
        expires_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), $9)`,
      [
        validatedData.email,
        code,
        false,
        validatedData.name,
        validatedData.subject, // Store subject in phone field (temporary workaround)
        validatedData.message,
        ipAddress,
        0,
        expiresAt,
      ],
    );

    // Send verification email
    try {
      await sendVerificationEmail(validatedData.email, code);
    } catch (emailError) {
      console.error("Failed to send verification email:", emailError);
      // Clean up database entry if email fails
      await query(
        "DELETE FROM email_verifications WHERE email = $1 AND code = $2 AND verified = FALSE",
        [validatedData.email, code],
      );
      throw new Error("Failed to send verification email. Please try again.");
    }

    // Return success response with rate limit headers
    const response = NextResponse.json({
      success: true,
      message: "Verification email sent. Please check your inbox.",
    });

    return addRateLimitHeaders(response, rateLimitResult);
  } catch (error) {
    console.error("Contact form submission error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: "Invalid form data",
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
        error: "An unexpected error occurred. Please try again later.",
      },
      { status: 500 },
    );
  }
}
