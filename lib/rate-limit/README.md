# Rate Limiting System

IP-based rate limiting for anti-spam protection without CAPTCHA.

## Overview

This rate limiting system provides:
- **IP-based tracking** - Identifies users by IP address
- **Flexible configuration** - Different limits for different endpoints
- **Dual storage** - In-memory for development, Redis/ValKey for production
- **Standard headers** - X-RateLimit-* headers for client information
- **Type-safe** - Full TypeScript support

## Quick Start

### Basic Usage in API Route

```typescript
import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  RATE_LIMITS,
  getRateLimitKey,
  createRateLimitResponse,
  addRateLimitHeaders,
} from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  // Get rate limit key from request IP
  const key = getRateLimitKey(request, "contactForm");

  // Check rate limit
  const result = await checkRateLimit(key, RATE_LIMITS.contactForm);

  // If rate limited, return 429 response
  if (!result.allowed) {
    return createRateLimitResponse(
      result,
      "Too many contact form submissions. Please try again later."
    );
  }

  // Process request...
  const data = await processContactForm(request);

  // Return success with rate limit headers
  const response = NextResponse.json({ success: true, data });
  return addRateLimitHeaders(response, result);
}
```

## Configuration

Rate limits are defined in `config.ts`:

```typescript
export const RATE_LIMITS = {
  contactForm: { windowMs: 15 * 60 * 1000, max: 5 }, // 5 per 15 min
  newsletter: { windowMs: 60 * 60 * 1000, max: 3 },   // 3 per hour
  verification: { windowMs: 5 * 60 * 1000, max: 10 }, // 10 per 5 min
}
```

### Custom Configuration

```typescript
import { checkRateLimit, createRateLimitKey } from "@/lib/rate-limit";

const customLimit = {
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 requests
};

const key = createRateLimitKey("customEndpoint", ipAddress);
const result = await checkRateLimit(key, customLimit);
```

## Storage

### Development (In-Memory)

The default store is in-memory, perfect for development:

```typescript
// No setup needed - works out of the box
import { checkRateLimit } from "@/lib/rate-limit";
```

### Production (Redis/ValKey)

For production, use Redis or ValKey:

1. Install Redis client:
```bash
pnpm add ioredis
```

2. Configure Redis store:
```typescript
// lib/redis.ts
import Redis from "ioredis";
import { createRateLimitStore, setDefaultStore } from "@/lib/rate-limit";

const redis = new Redis(process.env.VALKEY_URL || process.env.REDIS_URL);

const store = createRateLimitStore(redis);
setDefaultStore(store);

export { redis };
```

3. Import in your app initialization:
```typescript
// app/layout.tsx or middleware.ts
import "@/lib/redis"; // Initialize Redis store
```

## API Reference

### checkRateLimit

Check if a request should be rate limited.

```typescript
function checkRateLimit(
  key: string,
  limit: RateLimitConfig,
  store?: RateLimitStore
): Promise<RateLimitResult>
```

**Parameters:**
- `key` - Unique identifier (e.g., "contactForm:192.168.1.1")
- `limit` - Rate limit configuration
- `store` - Optional custom store

**Returns:**
```typescript
{
  allowed: boolean;      // Whether request is allowed
  remaining: number;     // Requests remaining in window
  resetTime: number;     // Timestamp when limit resets (ms)
  limit: number;         // Total limit for this window
}
```

### getClientIp

Extract client IP from Next.js request.

```typescript
function getClientIp(request: NextRequest): string
```

Checks headers in priority order:
1. `X-Forwarded-For` (proxy/load balancer)
2. `X-Real-IP` (nginx)
3. `CF-Connecting-IP` (Cloudflare)
4. Request IP from Next.js

### getRateLimitKey

Create a rate limit key from request and prefix.

```typescript
function getRateLimitKey(request: NextRequest, prefix: string): string
```

**Example:**
```typescript
const key = getRateLimitKey(request, "contactForm");
// Returns: "contactForm:192.168.1.1"
```

### createRateLimitResponse

Create a 429 error response with rate limit headers.

```typescript
function createRateLimitResponse(
  result: RateLimitResult,
  message?: string
): NextResponse
```

**Response includes:**
- `X-RateLimit-Limit` - Maximum requests allowed
- `X-RateLimit-Remaining` - Requests remaining
- `X-RateLimit-Reset` - Unix timestamp when limit resets
- `Retry-After` - Seconds until client can retry

### addRateLimitHeaders

Add rate limit headers to successful response.

```typescript
function addRateLimitHeaders(
  response: NextResponse,
  result: RateLimitResult
): NextResponse
```

### resetRateLimit

Manually reset rate limit for a key.

```typescript
function resetRateLimit(
  key: string,
  store?: RateLimitStore
): Promise<void>
```

**Use case:** Admin overrides or testing

### getRateLimitStatus

Check rate limit status without incrementing.

```typescript
function getRateLimitStatus(
  key: string,
  limit: RateLimitConfig,
  store?: RateLimitStore
): Promise<RateLimitResult | null>
```

## Response Headers

### Success (200)
```
X-RateLimit-Limit: 5
X-RateLimit-Remaining: 3
X-RateLimit-Reset: 1704067200
```

### Rate Limited (429)
```
X-RateLimit-Limit: 5
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1704067200
Retry-After: 120
```

## Complete Examples

### Contact Form with Verification

```typescript
// app/api/contact/send/route.ts
import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  RATE_LIMITS,
  getRateLimitKey,
  createRateLimitResponse,
  addRateLimitHeaders,
} from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  // Check rate limit
  const key = getRateLimitKey(request, "contactForm");
  const result = await checkRateLimit(key, RATE_LIMITS.contactForm);

  if (!result.allowed) {
    return createRateLimitResponse(
      result,
      "Too many submissions. Please try again later."
    );
  }

  // Validate request body
  const body = await request.json();
  const { email, name, message, verificationCode } = body;

  // Verify code and send email...
  const success = await sendContactEmail({ email, name, message });

  const response = NextResponse.json({ success });
  return addRateLimitHeaders(response, result);
}
```

### Newsletter Signup

```typescript
// app/api/newsletter/subscribe/route.ts
import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  RATE_LIMITS,
  getRateLimitKey,
  createRateLimitResponse,
  addRateLimitHeaders,
} from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  const key = getRateLimitKey(request, "newsletter");
  const result = await checkRateLimit(key, RATE_LIMITS.newsletter);

  if (!result.allowed) {
    return createRateLimitResponse(
      result,
      "Too many newsletter signup attempts."
    );
  }

  const { email, name } = await request.json();

  // Add to newsletter subscribers...
  await addNewsletterSubscriber(email, name);

  const response = NextResponse.json({ success: true });
  return addRateLimitHeaders(response, result);
}
```

### Verification Code Request

```typescript
// app/api/contact/verify/route.ts
import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  RATE_LIMITS,
  getRateLimitKey,
  createRateLimitResponse,
  addRateLimitHeaders,
} from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  const key = getRateLimitKey(request, "verification");
  const result = await checkRateLimit(key, RATE_LIMITS.verification);

  if (!result.allowed) {
    return createRateLimitResponse(
      result,
      "Too many verification attempts."
    );
  }

  const { email } = await request.json();

  // Generate and send verification code...
  const code = await generateVerificationCode(email);
  await sendVerificationEmail(email, code);

  const response = NextResponse.json({ success: true });
  return addRateLimitHeaders(response, result);
}
```

## Testing

### Manual Reset

```typescript
import { resetRateLimit } from "@/lib/rate-limit";

// Reset rate limit for specific IP
await resetRateLimit("contactForm:192.168.1.1");
```

### Check Status Without Incrementing

```typescript
import { getRateLimitStatus, RATE_LIMITS } from "@/lib/rate-limit";

const status = await getRateLimitStatus(
  "contactForm:192.168.1.1",
  RATE_LIMITS.contactForm
);

console.log(`${status.remaining} requests remaining`);
```

## Environment Variables

For production Redis/ValKey setup:

```env
# .env.local
VALKEY_URL=redis://localhost:6379
# or
REDIS_URL=redis://localhost:6379
```

## Error Handling

```typescript
try {
  const result = await checkRateLimit(key, limit);
  if (!result.allowed) {
    return createRateLimitResponse(result);
  }
  // Process request...
} catch (error) {
  console.error("Rate limit check failed:", error);
  // Fail open: allow request if rate limiting is unavailable
  return NextResponse.json({ success: true });
}
```

## Best Practices

1. **Always add headers** - Include rate limit headers on both success and error responses
2. **Fail open** - If rate limiting fails, allow the request (better UX)
3. **Use specific keys** - Separate rate limits per endpoint
4. **Monitor logs** - Track rate limit hits for abuse patterns
5. **Adjust limits** - Fine-tune based on actual usage patterns
6. **Test thoroughly** - Verify rate limits work correctly in all scenarios

## Architecture Decisions

- **No CAPTCHA** - Rate limiting provides sufficient protection for low-volume site
- **IP-based** - Simple and effective for this use case
- **In-memory dev** - Fast development without external dependencies
- **Redis prod** - Distributed rate limiting for multi-instance deployments
- **Standard headers** - Follow RFC 6585 for rate limiting
