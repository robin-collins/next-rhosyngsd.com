/**
 * Rate limiting system for rhosyngsd.com
 *
 * IP-based rate limiting for anti-spam protection without CAPTCHA.
 *
 * @example Basic usage in API route
 * ```typescript
 * import { checkRateLimit, RATE_LIMITS, getRateLimitKey, createRateLimitResponse } from "@/lib/rate-limit";
 *
 * export async function POST(request: NextRequest) {
 *   const key = getRateLimitKey(request, "contactForm");
 *   const result = await checkRateLimit(key, RATE_LIMITS.contactForm);
 *
 *   if (!result.allowed) {
 *     return createRateLimitResponse(result);
 *   }
 *
 *   // Process request...
 *   return NextResponse.json({ success: true });
 * }
 * ```
 *
 * @example Production setup with Redis
 * ```typescript
 * import Redis from "ioredis";
 * import { createRateLimitStore, setDefaultStore } from "@/lib/rate-limit";
 *
 * const redis = new Redis(process.env.REDIS_URL);
 * const store = createRateLimitStore(redis);
 * setDefaultStore(store);
 * ```
 *
 * @module rate-limit
 */

// Configuration
export { RATE_LIMITS, getRateLimitConfig } from "./config";
export type { RateLimitConfig } from "./config";

// Store
export {
  createRateLimitStore,
  defaultStore,
  setDefaultStore,
} from "./store";
export type { RateLimitStore } from "./store";

// Limiter
export {
  checkRateLimit,
  resetRateLimit,
  getRateLimitStatus,
  createRateLimitKey,
} from "./limiter";
export type { RateLimitResult } from "./limiter";

// Middleware
export {
  getClientIp,
  createRateLimitResponse,
  addRateLimitHeaders,
  getRateLimitKey,
} from "./middleware";
export type { RateLimitErrorResponse } from "./middleware";
