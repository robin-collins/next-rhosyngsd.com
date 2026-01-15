/**
 * Rate limit storage implementations
 *
 * Provides in-memory storage for development and ValKey/Redis for production.
 */

/**
 * Redis client interface for rate limiting
 * Compatible with ioredis and node-redis
 */
interface RedisClient {
  incr(key: string): Promise<number>;
  expire(key: string, seconds: number): Promise<number>;
  get(key: string): Promise<string | null>;
  ttl(key: string): Promise<number>;
  del(key: string): Promise<number>;
  multi(): RedisMulti;
}

interface RedisMulti {
  incr(key: string): this;
  expire(key: string, seconds: number): this;
  exec(): Promise<Array<[Error | null, unknown]>>;
}

export interface RateLimitStore {
  /**
   * Increment the counter for a key
   * @param key - Rate limit key (e.g., "contactForm:192.168.1.1")
   * @param windowMs - Time window in milliseconds
   * @returns Current count and reset timestamp
   */
  increment(
    key: string,
    windowMs: number,
  ): Promise<{ count: number; resetTime: number }>;

  /**
   * Get current count for a key
   * @param key - Rate limit key
   * @returns Current count and reset timestamp, or null if not found
   */
  get(key: string): Promise<{ count: number; resetTime: number } | null>;

  /**
   * Reset/delete a key
   * @param key - Rate limit key
   */
  reset(key: string): Promise<void>;
}

/**
 * In-memory rate limit store for development
 */
class InMemoryStore implements RateLimitStore {
  private store: Map<string, { count: number; resetTime: number }> = new Map();

  async increment(
    key: string,
    windowMs: number,
  ): Promise<{ count: number; resetTime: number }> {
    const now = Date.now();
    const existing = this.store.get(key);

    // If key exists and hasn't expired, increment
    if (existing && existing.resetTime > now) {
      existing.count += 1;
      this.store.set(key, existing);
      return existing;
    }

    // Create new entry
    const resetTime = now + windowMs;
    const entry = { count: 1, resetTime };
    this.store.set(key, entry);

    // Clean up expired entries periodically
    this.cleanupExpired();

    return entry;
  }

  async get(key: string): Promise<{ count: number; resetTime: number } | null> {
    const now = Date.now();
    const existing = this.store.get(key);

    if (!existing) {
      return null;
    }

    // Check if expired
    if (existing.resetTime <= now) {
      this.store.delete(key);
      return null;
    }

    return existing;
  }

  async reset(key: string): Promise<void> {
    this.store.delete(key);
  }

  /**
   * Remove expired entries from store
   */
  private cleanupExpired(): void {
    const now = Date.now();
    for (const [key, value] of this.store.entries()) {
      if (value.resetTime <= now) {
        this.store.delete(key);
      }
    }
  }
}

/**
 * ValKey/Redis rate limit store for production
 *
 * Note: This requires the 'ioredis' package to be installed.
 * Install with: pnpm add ioredis
 */
class RedisStore implements RateLimitStore {
  private client: RedisClient;

  constructor(client: RedisClient) {
    this.client = client;
  }

  async increment(
    key: string,
    windowMs: number,
  ): Promise<{ count: number; resetTime: number }> {
    const now = Date.now();
    const resetTime = now + windowMs;
    const ttlSeconds = Math.ceil(windowMs / 1000);

    // Use Redis transaction to increment and set expiry atomically
    const count = await this.client
      .multi()
      .incr(key)
      .expire(key, ttlSeconds)
      .exec()
      .then((results) => {
        // Redis multi returns [[error, result], ...]
        if (!results || results.length === 0) {
          throw new Error("Redis multi exec failed");
        }
        const incrResult = results[0];
        if (!incrResult) {
          throw new Error("Redis INCR failed");
        }
        return incrResult[1] as number; // Get INCR result
      });

    return { count, resetTime };
  }

  async get(key: string): Promise<{ count: number; resetTime: number } | null> {
    const [count, ttl] = await Promise.all([
      this.client.get(key),
      this.client.ttl(key),
    ]);

    if (!count || ttl <= 0) {
      return null;
    }

    const resetTime = Date.now() + ttl * 1000;
    return { count: parseInt(count, 10), resetTime };
  }

  async reset(key: string): Promise<void> {
    await this.client.del(key);
  }
}

/**
 * Create a rate limit store
 * @param redisClient - Optional Redis/ValKey client for production
 * @returns Rate limit store instance
 */
export function createRateLimitStore(
  redisClient?: RedisClient,
): RateLimitStore {
  if (redisClient) {
    return new RedisStore(redisClient);
  }
  return new InMemoryStore();
}

/**
 * Default store instance (in-memory for development)
 * Override this in production by calling createRateLimitStore with Redis client
 */
export let defaultStore: RateLimitStore = createRateLimitStore();

/**
 * Set the default store
 * @param store - Rate limit store to use as default
 */
export function setDefaultStore(store: RateLimitStore): void {
  defaultStore = store;
}
