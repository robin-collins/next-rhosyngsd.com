/**
 * Example usage patterns for the rate limiting system
 *
 * These examples demonstrate how to use rate limiting in various scenarios.
 * Copy and adapt these patterns for your API routes.
 */

import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  checkRateLimit,
  RATE_LIMITS,
  getRateLimitKey,
  createRateLimitResponse,
  addRateLimitHeaders,
  resetRateLimit,
  getRateLimitStatus,
  createRateLimitKey,
  getClientIp,
} from "./index";

/**
 * Example 1: Basic contact form protection
 */
export async function exampleContactFormHandler(request: NextRequest) {
  // Get rate limit key from request IP
  const key = getRateLimitKey(request, "contactForm");

  // Check rate limit
  const result = await checkRateLimit(key, RATE_LIMITS.contactForm);

  // If rate limited, return 429 response
  if (!result.allowed) {
    return createRateLimitResponse(
      result,
      "Too many contact form submissions. Please try again later.",
    );
  }

  // Process request (validation, verification, etc.)
  void (await request.json());

  // Your contact form logic here...
  const success = true; // placeholder

  // Return success with rate limit headers
  const response = NextResponse.json({ success });
  return addRateLimitHeaders(response, result);
}

/**
 * Example 2: Newsletter signup with custom error messages
 */
export async function exampleNewsletterHandler(request: NextRequest) {
  const key = getRateLimitKey(request, "newsletter");
  const result = await checkRateLimit(key, RATE_LIMITS.newsletter);

  if (!result.allowed) {
    const minutesUntilReset = Math.ceil(
      (result.resetTime - Date.now()) / 60000,
    );
    return createRateLimitResponse(
      result,
      `Too many newsletter signup attempts. Please try again in ${minutesUntilReset} minutes.`,
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { email: _email, name: _name } = await request.json();

  // Your newsletter signup logic here...
  const success = true; // placeholder

  const response = NextResponse.json({
    success,
    message: "Successfully subscribed to newsletter",
  });
  return addRateLimitHeaders(response, result);
}

/**
 * Example 3: Verification code with attempt tracking
 */
export async function exampleVerificationHandler(request: NextRequest) {
  const key = getRateLimitKey(request, "verification");
  const result = await checkRateLimit(key, RATE_LIMITS.verification);

  if (!result.allowed) {
    return createRateLimitResponse(
      result,
      "Too many verification attempts. Please wait before requesting a new code.",
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { email: _email } = await request.json();

  // Generate 6-digit code
  void Math.floor(100000 + Math.random() * 900000).toString();

  // Your verification logic here...
  // - Store code in database with expiry
  // - Send email with code
  const success = true; // placeholder

  const response = NextResponse.json({
    success,
    message: "Verification code sent",
    // Don't send the actual code in production!
  });
  return addRateLimitHeaders(response, result);
}

/**
 * Example 4: Admin endpoint with rate limit bypass
 */
export async function exampleAdminHandler(request: NextRequest) {
  // Check if user is admin
  const isAdmin = false; // Replace with actual admin check

  if (isAdmin) {
    // Bypass rate limiting for admins
    const response = NextResponse.json({ success: true });
    return response;
  }

  // Apply rate limiting for non-admins
  const key = getRateLimitKey(request, "contactForm");
  const result = await checkRateLimit(key, RATE_LIMITS.contactForm);

  if (!result.allowed) {
    return createRateLimitResponse(result);
  }

  const response = NextResponse.json({ success: true });
  return addRateLimitHeaders(response, result);
}

/**
 * Example 5: Custom rate limit configuration
 */
export async function exampleCustomLimitHandler(request: NextRequest) {
  // Custom limit: 20 requests per minute
  const customLimit = {
    windowMs: 60 * 1000, // 1 minute
    max: 20,
  };

  const ip = getClientIp(request);
  const key = createRateLimitKey("customEndpoint", ip);

  const result = await checkRateLimit(key, customLimit);

  if (!result.allowed) {
    return createRateLimitResponse(
      result,
      "API rate limit exceeded. Slow down!",
    );
  }

  const response = NextResponse.json({ data: "API response" });
  return addRateLimitHeaders(response, result);
}

/**
 * Example 6: Check status before expensive operation
 */
export async function examplePreCheckHandler(request: NextRequest) {
  const key = getRateLimitKey(request, "contactForm");

  // Check status without incrementing
  const status = await getRateLimitStatus(key, RATE_LIMITS.contactForm);

  if (!status || !status.allowed) {
    return createRateLimitResponse(
      status || {
        allowed: false,
        remaining: 0,
        resetTime: Date.now() + 900000,
        limit: 5,
      },
    );
  }

  // Now check and increment
  const result = await checkRateLimit(key, RATE_LIMITS.contactForm);

  if (!result.allowed) {
    return createRateLimitResponse(result);
  }

  // Perform expensive operation...
  const response = NextResponse.json({ success: true });
  return addRateLimitHeaders(response, result);
}

/**
 * Example 7: Manual reset (admin function)
 */
export async function exampleResetHandler(request: NextRequest) {
  // Verify admin authentication...
  const isAdmin = false; // Replace with actual admin check

  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { ip, category } = await request.json();

  // Reset rate limit for specific IP and category
  const key = createRateLimitKey(category, ip);
  await resetRateLimit(key);

  return NextResponse.json({
    success: true,
    message: `Rate limit reset for ${category}:${ip}`,
  });
}

/**
 * Example 8: Error handling with fallback
 */
export async function exampleErrorHandlingHandler(request: NextRequest) {
  const key = getRateLimitKey(request, "contactForm");

  try {
    const result = await checkRateLimit(key, RATE_LIMITS.contactForm);

    if (!result.allowed) {
      return createRateLimitResponse(result);
    }

    // Process request...
    const response = NextResponse.json({ success: true });
    return addRateLimitHeaders(response, result);
  } catch (error) {
    // Log error
    console.error("Rate limit check failed:", error);

    // Fail open: allow the request if rate limiting is unavailable
    // This ensures service availability even if Redis/storage fails
    return NextResponse.json({
      success: true,
      warning: "Rate limiting temporarily unavailable",
    });
  }
}

/**
 * Example 9: Multiple endpoints with shared key
 */
export async function exampleSharedKeyHandler(request: NextRequest) {
  const ip = getClientIp(request);

  // Share rate limit across multiple related endpoints
  const sharedKey = createRateLimitKey("api", ip);

  // Combined limit: 100 requests per hour across all API endpoints
  const apiLimit = {
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 100,
  };

  const result = await checkRateLimit(sharedKey, apiLimit);

  if (!result.allowed) {
    return createRateLimitResponse(
      result,
      "API rate limit exceeded. Please try again later.",
    );
  }

  const response = NextResponse.json({ data: "API response" });
  return addRateLimitHeaders(response, result);
}

/**
 * Example 10: Progressive rate limiting
 */
export async function exampleProgressiveHandler(request: NextRequest) {
  const key = getRateLimitKey(request, "contactForm");

  // First check: Strict limit
  const strictResult = await getRateLimitStatus(key, RATE_LIMITS.contactForm);

  if (strictResult && !strictResult.allowed) {
    // Apply progressive penalty
    const hourlyKey = `${key}:hourly`;
    const hourlyLimit = {
      windowMs: 60 * 60 * 1000, // 1 hour
      max: 10,
    };

    const hourlyResult = await checkRateLimit(hourlyKey, hourlyLimit);

    if (!hourlyResult.allowed) {
      return createRateLimitResponse(
        hourlyResult,
        "Rate limit exceeded multiple times. Extended cooldown applied.",
      );
    }
  }

  // Apply normal rate limit
  const result = await checkRateLimit(key, RATE_LIMITS.contactForm);

  if (!result.allowed) {
    return createRateLimitResponse(result);
  }

  const response = NextResponse.json({ success: true });
  return addRateLimitHeaders(response, result);
}
