/**
 * Next.js middleware helpers for rate limiting
 *
 * Provides utilities for extracting client IP and creating rate limit responses.
 */

import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import type { RateLimitResult } from "./limiter";

/**
 * Extract client IP address from Next.js request
 *
 * Checks headers in priority order:
 * 1. X-Forwarded-For (proxy/load balancer)
 * 2. X-Real-IP (nginx)
 * 3. CF-Connecting-IP (Cloudflare)
 * 4. Request IP from Next.js
 *
 * @param request - Next.js request object
 * @returns Client IP address, or "unknown" if unable to determine
 *
 * @example
 * ```typescript
 * const ip = getClientIp(request);
 * const key = createRateLimitKey("contactForm", ip);
 * ```
 */
export function getClientIp(request: NextRequest): string {
  // Check X-Forwarded-For (most common in reverse proxy setups)
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    // X-Forwarded-For can contain multiple IPs: "client, proxy1, proxy2"
    // Take the first one (original client)
    const firstIp = forwardedFor.split(",")[0];
    return firstIp ? firstIp.trim() : "unknown";
  }

  // Check X-Real-IP (nginx)
  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return realIp.trim();
  }

  // Check CF-Connecting-IP (Cloudflare)
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp) {
    return cfIp.trim();
  }

  // Fallback to Next.js ip property (may not exist in all environments)
  // @ts-expect-error - ip property may not exist on NextRequest in all versions
  const ip = request.ip as string | undefined;
  if (ip) {
    return ip;
  }

  // Last resort fallback
  return "unknown";
}

/**
 * Create a rate limit error response with proper headers
 *
 * Returns 429 Too Many Requests with:
 * - X-RateLimit-Limit: Maximum requests allowed
 * - X-RateLimit-Remaining: Requests remaining in window
 * - X-RateLimit-Reset: Timestamp when limit resets
 * - Retry-After: Seconds until the client can retry
 *
 * @param result - Rate limit check result
 * @param message - Optional custom error message
 * @returns Next.js response with 429 status and rate limit headers
 *
 * @example
 * ```typescript
 * const result = await checkRateLimit(key, config);
 * if (!result.allowed) {
 *   return createRateLimitResponse(result, "Too many contact form submissions");
 * }
 * ```
 */
export function createRateLimitResponse(
  result: RateLimitResult,
  message?: string,
): NextResponse {
  const retryAfterSeconds = Math.ceil((result.resetTime - Date.now()) / 1000);

  const response = NextResponse.json(
    {
      error: message || "Too many requests. Please try again later.",
      retryAfter: retryAfterSeconds,
      resetTime: result.resetTime,
    },
    { status: 429 },
  );

  // Add rate limit headers
  response.headers.set("X-RateLimit-Limit", result.limit.toString());
  response.headers.set("X-RateLimit-Remaining", result.remaining.toString());
  response.headers.set(
    "X-RateLimit-Reset",
    Math.floor(result.resetTime / 1000).toString(),
  );
  response.headers.set("Retry-After", retryAfterSeconds.toString());

  return response;
}

/**
 * Add rate limit headers to a successful response
 *
 * @param response - Existing response to add headers to
 * @param result - Rate limit check result
 * @returns Response with rate limit headers added
 *
 * @example
 * ```typescript
 * const result = await checkRateLimit(key, config);
 * if (result.allowed) {
 *   const response = NextResponse.json({ success: true });
 *   return addRateLimitHeaders(response, result);
 * }
 * ```
 */
export function addRateLimitHeaders(
  response: NextResponse,
  result: RateLimitResult,
): NextResponse {
  response.headers.set("X-RateLimit-Limit", result.limit.toString());
  response.headers.set("X-RateLimit-Remaining", result.remaining.toString());
  response.headers.set(
    "X-RateLimit-Reset",
    Math.floor(result.resetTime / 1000).toString(),
  );
  return response;
}

/**
 * Create a rate limit key from request
 *
 * Convenience function that combines prefix with extracted IP
 *
 * @param request - Next.js request object
 * @param prefix - Rate limit category (e.g., "contactForm", "newsletter")
 * @returns Formatted rate limit key
 *
 * @example
 * ```typescript
 * const key = getRateLimitKey(request, "contactForm");
 * // Returns: "contactForm:192.168.1.1"
 * ```
 */
export function getRateLimitKey(request: NextRequest, prefix: string): string {
  const ip = getClientIp(request);
  return `${prefix}:${ip}`;
}

/**
 * Standardized rate limit error response body
 */
export interface RateLimitErrorResponse {
  error: string;
  retryAfter: number;
  resetTime: number;
}
