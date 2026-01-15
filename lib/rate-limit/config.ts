/**
 * Rate limiting configuration for anti-spam protection
 *
 * Configuration based on expected traffic patterns:
 * - Contact form: Low volume, strict limits
 * - Newsletter: Very low frequency, moderate limits
 * - Verification: Higher frequency during form submission flow
 */

export interface RateLimitConfig {
  /** Time window in milliseconds */
  windowMs: number;
  /** Maximum number of requests allowed within the window */
  max: number;
}

/**
 * Rate limit configurations for different endpoints
 */
export const RATE_LIMITS = {
  /** Contact form submission: 5 requests per 15 minutes */
  contactForm: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5,
  } as RateLimitConfig,

  /** Newsletter signup: 3 requests per hour */
  newsletter: {
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 3,
  } as RateLimitConfig,

  /** Verification code requests: 10 requests per 5 minutes */
  verification: {
    windowMs: 5 * 60 * 1000, // 5 minutes
    max: 10,
  } as RateLimitConfig,
} as const;

/**
 * Get rate limit configuration by key
 */
export function getRateLimitConfig(
  key: keyof typeof RATE_LIMITS,
): RateLimitConfig {
  return RATE_LIMITS[key];
}
