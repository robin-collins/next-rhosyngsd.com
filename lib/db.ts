/**
 * Database connection module for PostgreSQL
 *
 * This module provides a connection pool for the PostgreSQL database
 * containing the dog pedigree data (~53,000 records).
 *
 * Uses node-postgres (pg) for PostgreSQL connections.
 * Database schema is defined in reference/schema.sql
 */

import { Pool, PoolClient } from "pg";

// Environment variables for database connection
// Uses POSTGRES_* variables (set in .env) with DB_* fallbacks for compatibility
const DB_CONFIG = {
  host: process.env.POSTGRES_HOST ?? process.env.DB_HOST ?? "localhost",
  port: parseInt(
    process.env.POSTGRES_PORT ?? process.env.DB_PORT ?? "5432",
    10,
  ),
  database: process.env.POSTGRES_DB ?? process.env.DB_NAME ?? "rhosyn_gsd",
  user: process.env.POSTGRES_USER ?? process.env.DB_USER ?? "postgres",
  password: process.env.POSTGRES_PASSWORD ?? process.env.DB_PASSWORD ?? "",
  // Connection pool settings optimized for 53k dog database
  max: parseInt(process.env.DB_POOL_MAX ?? "20", 10), // Increased from 10
  min: parseInt(process.env.DB_POOL_MIN ?? "5", 10), // Minimum idle connections
  idleTimeoutMillis: parseInt(process.env.DB_IDLE_TIMEOUT ?? "30000", 10),
  connectionTimeoutMillis: parseInt(
    process.env.DB_CONNECTION_TIMEOUT ?? "3000",
    10,
  ), // Increased from 2s
  // Performance optimizations
  statement_timeout: parseInt(process.env.DB_STATEMENT_TIMEOUT ?? "10000", 10), // 10s max query time
  query_timeout: parseInt(process.env.DB_QUERY_TIMEOUT ?? "10000", 10),
  // Enable connection keep-alive
  keepAlive: true,
  keepAliveInitialDelayMillis: 10000,
  // Application name for monitoring
  application_name: "rhosyn_web",
  // Route unqualified 'dogs' queries to payload.dogs (PayloadCMS-managed).
  // public schema remains accessible for normalize_dog_name(), email_verifications, etc.
  options: "-c search_path=payload,public",
} as const;

/**
 * Database connection pool
 */

export const pool = new Pool(DB_CONFIG);

/**
 * Execute a database query
 *
 * @param text - SQL query text with $1, $2, etc. placeholders
 * @param params - Array of parameters to bind to the query
 * @returns Promise resolving to array of result rows
 */
export async function query<T = unknown>(
  text: string,
  params?: unknown[],
): Promise<T[]> {
  const client = await pool.connect();
  try {
    const result = await client.query(text, params);
    return result.rows as T[];
  } finally {
    client.release();
  }
}

/**
 * Execute a database transaction
 *
 * @param callback - Async function that receives a database client
 * @returns Promise resolving to the callback's return value
 */
export async function transaction<T>(
  callback: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Database utility functions
 */
export const db = {
  /**
   * Get a dog by slug (normalized name)
   * Uses the normalize_dog_name() function from schema
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async getDogBySlug(_slug: string): Promise<unknown> {
    throw new Error("Database not configured");
  },

  /**
   * Get pedigree with linebreeding analysis
   * Uses the recursive CTE from reference/pedigree-with-lb.sql
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async getPedigreeWithLinebreeding(_slug: string): Promise<unknown> {
    throw new Error("Database not configured");
  },

  /**
   * Get featured dogs (stud dogs, females, upcoming)
   */
  async getFeaturedDogs(
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _type?: "stud" | "female" | "upcoming",
  ): Promise<unknown[]> {
    throw new Error("Database not configured");
  },

  /**
   * Search dogs by name
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async searchDogs(_query: string, _limit?: number): Promise<unknown[]> {
    throw new Error("Database not configured");
  },
} as const;

/**
 * Type definitions for database models
 * These should be replaced with actual types from your ORM or schema
 */
export interface Dog {
  dog_id: number;
  name: string;
  sire: string | null;
  dam: string | null;
  sex: "M" | "F" | null;
  dob: Date | null;
  registration_no: string | null;
  color: string | null;
  is_stud_dog: boolean;
  is_female: boolean;
  is_upcoming: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface PedigreeNode extends Dog {
  generation: number;
  path: string;
  common_ancestor_paths: string[] | null;
}

export interface LinebreedingAnalysis {
  dog: Dog;
  pedigree: PedigreeNode[];
  coi_5gen: number | null;
  common_ancestors: Array<{
    name: string;
    count: number;
    generations: number[];
  }>;
}
