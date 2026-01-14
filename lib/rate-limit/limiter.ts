/**
 * Rate limiter implementation
 *
 * Provides the main checkRateLimit function for enforcing rate limits.
 */

import type { RateLimitConfig } from "./config";
import { defaultStore, type RateLimitStore } from "./store";

/**
 * Result of a rate limit check
 */
export interface RateLimitResult {
  /** Whether the request is allowed */
  allowed: boolean;
  /** Number of requests remaining in the current window */
  remaining: number;
  /** Timestamp when the rate limit resets (milliseconds since epoch) */
  resetTime: number;
  /** Total limit for this window */
  limit: number;
}

/**
 * Check if a request should be rate limited
 *
 * @param key - Unique identifier for the rate limit (e.g., "contactForm:192.168.1.1")
 * @param limit - Rate limit configuration
 * @param store - Optional custom store (defaults to global store)
 * @returns Rate limit result indicating if request is allowed
 *
 * @example
 * ```typescript
 * const result = await checkRateLimit("contactForm:192.168.1.1", {
 *   windowMs: 15 * 60 * 1000,
 *   max: 5
 * });
 *
 * if (!result.allowed) {
 *   console.log(`Rate limited. Try again at ${new Date(result.resetTime)}`);
 * }
 * ```
 */
export async function checkRateLimit(
  key: string,
  limit: RateLimitConfig,
  store: RateLimitStore = defaultStore
): Promise<RateLimitResult> {
  // Increment the counter
  const { count, resetTime } = await store.increment(key, limit.windowMs);

  const allowed = count <= limit.max;
  const remaining = Math.max(0, limit.max - count);

  return {
    allowed,
    remaining,
    resetTime,
    limit: limit.max,
  };
}

/**
 * Reset rate limit for a specific key
 *
 * @param key - Rate limit key to reset
 * @param store - Optional custom store (defaults to global store)
 *
 * @example
 * ```typescript
 * // Reset rate limit for an IP after manual verification
 * await resetRateLimit("contactForm:192.168.1.1");
 * ```
 */
export async function resetRateLimit(
  key: string,
  store: RateLimitStore = defaultStore
): Promise<void> {
  await store.reset(key);
}

/**
 * Get current rate limit status without incrementing
 *
 * @param key - Rate limit key to check
 * @param limit - Rate limit configuration
 * @param store - Optional custom store (defaults to global store)
 * @returns Rate limit result, or null if no limit is set
 *
 * @example
 * ```typescript
 * const status = await getRateLimitStatus("contactForm:192.168.1.1", {
 *   windowMs: 15 * 60 * 1000,
 *   max: 5
 * });
 *
 * if (status) {
 *   console.log(`${status.remaining} requests remaining`);
 * }
 * ```
 */
export async function getRateLimitStatus(
  key: string,
  limit: RateLimitConfig,
  store: RateLimitStore = defaultStore
): Promise<RateLimitResult | null> {
  const data = await store.get(key);

  if (!data) {
    // No limit set yet, all requests available
    return {
      allowed: true,
      remaining: limit.max,
      resetTime: Date.now() + limit.windowMs,
      limit: limit.max,
    };
  }

  const allowed = data.count < limit.max;
  const remaining = Math.max(0, limit.max - data.count);

  return {
    allowed,
    remaining,
    resetTime: data.resetTime,
    limit: limit.max,
  };
}

/**
 * Create a rate limit key from prefix and identifier
 *
 * @param prefix - Rate limit category (e.g., "contactForm", "newsletter")
 * @param identifier - Unique identifier (e.g., IP address)
 * @returns Formatted rate limit key
 *
 * @example
 * ```typescript
 * const key = createRateLimitKey("contactForm", "192.168.1.1");
 * // Returns: "contactForm:192.168.1.1"
 * ```
 */
export function createRateLimitKey(
  prefix: string,
  identifier: string
): string {
  return `${prefix}:${identifier}`;
}
