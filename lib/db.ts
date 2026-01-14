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
const DB_CONFIG = {
  host: process.env.DB_HOST ?? "localhost",
  port: parseInt(process.env.DB_PORT ?? "5432", 10),
  database: process.env.DB_NAME ?? "rhosyn_gsd",
  user: process.env.DB_USER ?? "postgres",
  password: process.env.DB_PASSWORD ?? "",
  // Connection pool settings
  max: parseInt(process.env.DB_POOL_MAX ?? "10", 10),
  idleTimeoutMillis: parseInt(process.env.DB_IDLE_TIMEOUT ?? "30000", 10),
  connectionTimeoutMillis: parseInt(
    process.env.DB_CONNECTION_TIMEOUT ?? "2000",
    10
  ),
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
  params?: unknown[]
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
  callback: (client: PoolClient) => Promise<T>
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
  async getDogBySlug(_slug: string): Promise<unknown> {
    throw new Error("Database not configured");
  },

  /**
   * Get pedigree with linebreeding analysis
   * Uses the recursive CTE from reference/pedigree-with-lb.sql
   */
  async getPedigreeWithLinebreeding(_slug: string): Promise<unknown> {
    throw new Error("Database not configured");
  },

  /**
   * Get featured dogs (stud dogs, females, upcoming)
   */
  async getFeaturedDogs(_type?: "stud" | "female" | "upcoming"): Promise<
    unknown[]
  > {
    throw new Error("Database not configured");
  },

  /**
   * Search dogs by name
   */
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
