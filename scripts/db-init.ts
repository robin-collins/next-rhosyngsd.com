#!/usr/bin/env tsx
/**
 * Database initialization script for rhosyngsd.com
 * Reads and executes the PostgreSQL schema from reference/schema.sql
 */

import { readFileSync } from "fs";
import { resolve } from "path";
import { Client } from "pg";

interface DBConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
}

/**
 * Load database configuration from environment variables
 */
function loadConfig(): DBConfig {
  return {
    host: process.env.POSTGRES_HOST || "localhost",
    port: parseInt(process.env.POSTGRES_PORT || "5432", 10),
    database: process.env.POSTGRES_DB || "rhosyngsd",
    user: process.env.POSTGRES_USER || "rhosyngsd",
    password: process.env.POSTGRES_PASSWORD || "",
  };
}

/**
 * Wait for PostgreSQL to be ready
 */
async function waitForPostgres(
  config: DBConfig,
  maxAttempts = 30,
): Promise<void> {
  console.log("⏳ Waiting for PostgreSQL...");

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const client = new Client({
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
      database: "postgres", // Connect to default database
    });

    try {
      await client.connect();
      await client.query("SELECT 1");
      await client.end();
      console.log("✅ PostgreSQL is ready!");
      return;
    } catch (error) {
      console.log(
        `   Attempt ${attempt}/${maxAttempts}: PostgreSQL is unavailable - sleeping`,
      );
      await new Promise((resolve) => setTimeout(resolve, 2000));
      try {
        await client.end();
      } catch {
        // Ignore cleanup errors
      }
    }
  }

  throw new Error("PostgreSQL did not become ready in time");
}

/**
 * Check if database exists, create if not
 */
async function ensureDatabase(config: DBConfig): Promise<void> {
  const client = new Client({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    database: "postgres", // Connect to default database
  });

  try {
    await client.connect();

    // Check if database exists
    const result = await client.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [config.database],
    );

    if (result.rows.length > 0) {
      console.log(`📦 Database '${config.database}' already exists`);
    } else {
      console.log(`📦 Creating database '${config.database}'...`);
      // Database names cannot be parameterized, but we control the input
      await client.query(`CREATE DATABASE ${config.database}`);
      console.log(`✅ Database '${config.database}' created`);
    }
  } finally {
    await client.end();
  }
}

/**
 * Apply schema to the database
 */
async function applySchema(config: DBConfig): Promise<void> {
  const schemaPath = resolve(__dirname, "../reference/schema.sql");
  console.log(`📋 Reading schema from: ${schemaPath}`);

  let schemaSQL: string;
  try {
    schemaSQL = readFileSync(schemaPath, "utf-8");
  } catch (error) {
    throw new Error(`Failed to read schema file: ${error}`);
  }

  const client = new Client({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    database: config.database,
  });

  try {
    await client.connect();
    console.log("📋 Applying schema...");

    // Execute the schema SQL
    await client.query(schemaSQL);

    console.log("✅ Schema applied successfully");
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to apply schema: ${error.message}`);
    }
    throw error;
  } finally {
    await client.end();
  }
}

/**
 * Display created tables and views
 */
async function showDatabaseInfo(config: DBConfig): Promise<void> {
  const client = new Client(config);

  try {
    await client.connect();

    // Show tables
    console.log("\nTables created:");
    const tables = await client.query(`
      SELECT tablename
      FROM pg_tables
      WHERE schemaname = 'public'
      ORDER BY tablename
    `);

    for (const row of tables.rows) {
      console.log(`  - ${row.tablename}`);
    }

    // Show views
    console.log("\nViews created:");
    const views = await client.query(`
      SELECT viewname
      FROM pg_views
      WHERE schemaname = 'public'
      ORDER BY viewname
    `);

    for (const row of views.rows) {
      console.log(`  - ${row.viewname}`);
    }

    // Show extensions
    console.log("\nExtensions enabled:");
    const extensions = await client.query(`
      SELECT extname
      FROM pg_extension
      WHERE extname != 'plpgsql'
      ORDER BY extname
    `);

    for (const row of extensions.rows) {
      console.log(`  - ${row.extname}`);
    }
  } finally {
    await client.end();
  }
}

/**
 * Main initialization function
 */
async function main(): Promise<void> {
  console.log("🐕 Initializing rhosyngsd.com database...\n");

  try {
    const config = loadConfig();

    // Step 1: Wait for PostgreSQL
    await waitForPostgres(config);

    // Step 2: Ensure database exists
    await ensureDatabase(config);

    // Step 3: Apply schema
    await applySchema(config);

    // Step 4: Show database info
    await showDatabaseInfo(config);

    console.log("\n✅ Database initialization complete!");
    process.exit(0);
  } catch (error) {
    console.error("\n❌ Database initialization failed:");
    if (error instanceof Error) {
      console.error(`   ${error.message}`);
    } else {
      console.error(error);
    }
    process.exit(1);
  }
}

// Run if executed directly
if (require.main === module) {
  main();
}

export { main as initDatabase };
