/**
 * Cache module for ValKey (Redis fork)
 *
 * This module provides caching functionality using ValKey,
 * a Redis fork that provides high-performance key-value caching.
 *
 * Cache strategy:
 * - Dog profiles: Cache for 1 hour (frequently viewed)
 * - Pedigree data: Cache for 24 hours (computationally expensive)
 * - Static content: Cache for 7 days (rarely changes)
 */

import Redis from "ioredis";

// Environment variables for cache connection
const CACHE_CONFIG = {
  host: process.env.VALKEY_HOST ?? process.env.REDIS_HOST ?? "localhost",
  port: parseInt(
    process.env.VALKEY_PORT ?? process.env.REDIS_PORT ?? "6379",
    10,
  ),
  password: process.env.VALKEY_PASSWORD ?? process.env.REDIS_PASSWORD,
  db: parseInt(process.env.VALKEY_DB ?? process.env.REDIS_DB ?? "0", 10),
  // Connection settings
  maxRetriesPerRequest: 3,
  enableReadyCheck: true,
  enableOfflineQueue: false,
  lazyConnect: true,
  // Reconnection settings
  retryStrategy: (times: number) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
  reconnectOnError: (err: Error) => {
    const targetError = "READONLY";
    if (err.message.includes(targetError)) {
      // Reconnect on READONLY errors
      return true;
    }
    return false;
  },
} as const;

/**
 * Cache key prefixes for organization
 */
export const CACHE_KEYS = {
  DOG_PROFILE: "dog:profile:",
  DOG_PEDIGREE: "dog:pedigree:",
  DOG_SEARCH: "dog:search:",
  FEATURED_DOGS: "featured:dogs:",
  CONTENT: "content:",
  SESSION: "session:",
} as const;

/**
 * Cache TTL (Time To Live) in seconds
 */
export const CACHE_TTL = {
  SHORT: 60 * 5, // 5 minutes - Frequently changing data
  MEDIUM: 60 * 60, // 1 hour - Dog profiles, search results
  LONG: 60 * 60 * 24, // 24 hours - Pedigree data (expensive to compute)
  WEEK: 60 * 60 * 24 * 7, // 7 days - Static content
} as const;

/**
 * Singleton Redis client with lazy connection
 */
let redisInstance: Redis | null = null;
let isConnecting = false;
let isConnected = false;

/**
 * Get or create Redis instance
 */
async function getRedis(): Promise<Redis | null> {
  if (redisInstance && isConnected) {
    return redisInstance;
  }

  if (isConnecting) {
    // Wait for connection to complete
    await new Promise((resolve) => setTimeout(resolve, 100));
    return getRedis();
  }

  try {
    isConnecting = true;

    if (!redisInstance) {
      redisInstance = new Redis(CACHE_CONFIG);

      // Event handlers
      redisInstance.on("connect", () => {
        console.log("[Cache] Connected to ValKey/Redis");
        isConnected = true;
      });

      redisInstance.on("ready", () => {
        console.log("[Cache] ValKey/Redis ready");
        isConnected = true;
      });

      redisInstance.on("error", (err: Error) => {
        console.error("[Cache] ValKey/Redis error:", err.message);
        isConnected = false;
      });

      redisInstance.on("close", () => {
        console.log("[Cache] ValKey/Redis connection closed");
        isConnected = false;
      });

      redisInstance.on("reconnecting", () => {
        console.log("[Cache] Reconnecting to ValKey/Redis...");
        isConnected = false;
      });
    }

    // Connect if not already connected
    if (!isConnected) {
      await redisInstance.connect();
    }

    return redisInstance;
  } catch (error) {
    console.error("[Cache] Failed to connect to ValKey/Redis:", error);
    isConnected = false;
    return null;
  } finally {
    isConnecting = false;
  }
}

/**
 * Export redis instance for direct access if needed
 */
export const redis = redisInstance;

/**
 * Cache interface for type-safe caching operations
 */
export const cache = {
  /**
   * Get a value from cache
   */
  async get<T = unknown>(key: string): Promise<T | null> {
    try {
      const client = await getRedis();
      if (!client) {
        console.warn("[Cache] Redis client not available, skipping cache get");
        return null;
      }

      const value = await client.get(key);
      if (!value) {
        return null;
      }

      return JSON.parse(value) as T;
    } catch (error) {
      console.error(`[Cache] Error getting key "${key}":`, error);
      return null;
    }
  },

  /**
   * Set a value in cache with TTL
   */
  async set(
    key: string,
    value: unknown,
    ttl: number = CACHE_TTL.MEDIUM,
  ): Promise<void> {
    try {
      const client = await getRedis();
      if (!client) {
        console.warn("[Cache] Redis client not available, skipping cache set");
        return;
      }

      const serialized = JSON.stringify(value);
      await client.setex(key, ttl, serialized);
    } catch (error) {
      console.error(`[Cache] Error setting key "${key}":`, error);
    }
  },

  /**
   * Delete a value from cache
   */
  async del(key: string): Promise<void> {
    try {
      const client = await getRedis();
      if (!client) {
        console.warn(
          "[Cache] Redis client not available, skipping cache delete",
        );
        return;
      }

      await client.del(key);
    } catch (error) {
      console.error(`[Cache] Error deleting key "${key}":`, error);
    }
  },

  /**
   * Delete multiple keys matching a pattern
   * Uses SCAN to avoid blocking the server
   */
  async delPattern(pattern: string): Promise<void> {
    try {
      const client = await getRedis();
      if (!client) {
        console.warn(
          "[Cache] Redis client not available, skipping pattern delete",
        );
        return;
      }

      let cursor = "0";
      const keysToDelete: string[] = [];

      // Use SCAN to iterate through keys matching pattern
      do {
        const [nextCursor, keys] = await client.scan(
          cursor,
          "MATCH",
          pattern,
          "COUNT",
          100,
        );
        cursor = nextCursor;
        keysToDelete.push(...keys);
      } while (cursor !== "0");

      // Delete all matching keys in a pipeline for efficiency
      if (keysToDelete.length > 0) {
        const pipeline = client.pipeline();
        keysToDelete.forEach((key) => pipeline.del(key));
        await pipeline.exec();
        console.log(
          `[Cache] Deleted ${keysToDelete.length} keys matching pattern "${pattern}"`,
        );
      }
    } catch (error) {
      console.error(`[Cache] Error deleting pattern "${pattern}":`, error);
    }
  },

  /**
   * Check if a key exists
   */
  async exists(key: string): Promise<boolean> {
    try {
      const client = await getRedis();
      if (!client) {
        return false;
      }

      const result = await client.exists(key);
      return result === 1;
    } catch (error) {
      console.error(`[Cache] Error checking existence of key "${key}":`, error);
      return false;
    }
  },

  /**
   * Get or set a value (cache-aside pattern)
   */
  async getOrSet<T = unknown>(
    key: string,
    factory: () => Promise<T>,
    ttl: number = CACHE_TTL.MEDIUM,
  ): Promise<T> {
    try {
      // Try to get from cache first
      const cached = (await this.get(key)) as T | null;
      if (cached !== null) {
        return cached;
      }

      // If not in cache, generate the value
      const value = await factory();

      // Store in cache for next time
      await this.set(key, value, ttl);

      return value;
    } catch (error) {
      console.error(`[Cache] Error in getOrSet for key "${key}":`, error);
      // If cache fails, still return the generated value
      return await factory();
    }
  },
} as const;

/**
 * Helper functions for common caching patterns
 */

/**
 * Generate cache key for dog profile
 */
export function dogProfileKey(slug: string): string {
  return `${CACHE_KEYS.DOG_PROFILE}${slug}`;
}

/**
 * Generate cache key for pedigree
 */
export function pedigreeKey(slug: string): string {
  return `${CACHE_KEYS.DOG_PEDIGREE}${slug}`;
}

/**
 * Generate cache key for search results
 */
export function searchKey(query: string): string {
  return `${CACHE_KEYS.DOG_SEARCH}${query.toLowerCase().trim()}`;
}

/**
 * Generate cache key for featured dogs
 */
export function featuredDogsKey(
  type?: "stud" | "female" | "upcoming" | "excellent",
): string {
  return `${CACHE_KEYS.FEATURED_DOGS}${type ?? "all"}`;
}

/**
 * Generate cache key for progeny
 */
export function progenyKey(
  slug: string,
  sex: string = "all",
  page: number = 1,
  limit: number = 20,
): string {
  return `${CACHE_KEYS.DOG_SEARCH}progeny:${slug}:${sex}:${page}:${limit}`;
}

/**
 * Invalidate dog-related caches
 */
export async function invalidateDogCache(slug: string): Promise<void> {
  try {
    // Delete dog profile cache
    await cache.del(dogProfileKey(slug));

    // Delete pedigree cache
    await cache.del(pedigreeKey(slug));

    // Delete search caches that might contain this dog
    await cache.delPattern(`${CACHE_KEYS.DOG_SEARCH}*`);

    console.log(`[Cache] Invalidated cache for dog: ${slug}`);
  } catch (error) {
    console.error(`[Cache] Error invalidating dog cache for "${slug}":`, error);
  }
}

/**
 * Invalidate all featured dogs caches
 */
export async function invalidateFeaturedDogs(): Promise<void> {
  try {
    // Delete all featured dogs caches
    await cache.delPattern(`${CACHE_KEYS.FEATURED_DOGS}*`);

    console.log("[Cache] Invalidated all featured dogs caches");
  } catch (error) {
    console.error("[Cache] Error invalidating featured dogs cache:", error);
  }
}

/**
 * Cache statistics (for monitoring)
 */
export async function getCacheStats(): Promise<{
  hits: number;
  misses: number;
  hitRate: number;
}> {
  try {
    const client = await getRedis();
    if (!client) {
      return { hits: 0, misses: 0, hitRate: 0 };
    }

    // Get stats from Redis INFO command
    const info = await client.info("stats");
    const lines = info.split("\r\n");

    let hits = 0;
    let misses = 0;

    for (const line of lines) {
      if (line.startsWith("keyspace_hits:")) {
        hits = parseInt(line.split(":")[1] ?? "0", 10);
      } else if (line.startsWith("keyspace_misses:")) {
        misses = parseInt(line.split(":")[1] ?? "0", 10);
      }
    }

    const total = hits + misses;
    const hitRate = total > 0 ? hits / total : 0;

    return {
      hits,
      misses,
      hitRate,
    };
  } catch (error) {
    console.error("[Cache] Error getting cache stats:", error);
    return { hits: 0, misses: 0, hitRate: 0 };
  }
}

/**
 * Graceful shutdown handler
 */
export async function closeCache(): Promise<void> {
  if (redisInstance && isConnected) {
    try {
      console.log("[Cache] Closing ValKey/Redis connection...");
      await redisInstance.quit();
      isConnected = false;
      console.log("[Cache] ValKey/Redis connection closed gracefully");
    } catch (error) {
      console.error("[Cache] Error closing ValKey/Redis connection:", error);
      // Force disconnect if graceful shutdown fails
      redisInstance.disconnect();
    }
  }
}

// Register shutdown handlers
if (typeof process !== "undefined") {
  process.on("SIGINT", async () => {
    await closeCache();
    process.exit(0);
  });

  process.on("SIGTERM", async () => {
    await closeCache();
    process.exit(0);
  });
}
