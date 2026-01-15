#!/usr/bin/env tsx
/**
 * PayloadCMS initialization script for rhosyngsd.com
 *
 * This script:
 * 1. Initializes PayloadCMS and runs migrations
 * 2. Creates PayloadCMS tables (users, media, etc.)
 * 3. Seeds an admin user if one doesn't exist (idempotent)
 *
 * Environment variables required:
 * - DATABASE_URL: PostgreSQL connection string (e.g., postgres://user:pass@host:port/db)
 * - PAYLOAD_SECRET: Secret key for JWT tokens
 * - PAYLOAD_ADMIN_EMAIL: Email for the initial admin user
 * - PAYLOAD_ADMIN_PASSWORD: Password for the initial admin user
 *
 * Usage:
 *   pnpm payload:init
 *   tsx scripts/payload-init.ts
 */

import { getPayload } from "payload";
import config from "../payload.config";

interface AdminUserConfig {
  email: string;
  password: string;
  name: string;
}

/**
 * Load admin user configuration from environment variables
 */
function loadAdminConfig(): AdminUserConfig {
  const email = process.env.PAYLOAD_ADMIN_EMAIL;
  const password = process.env.PAYLOAD_ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "Missing required environment variables: PAYLOAD_ADMIN_EMAIL and/or PAYLOAD_ADMIN_PASSWORD",
    );
  }

  // Extract name from email (e.g., admin@example.com -> Admin)
  const name =
    email.split("@")[0].charAt(0).toUpperCase() + email.split("@")[0].slice(1);

  return { email, password, name };
}

/**
 * Validate required environment variables
 */
function validateEnvironment(): void {
  const required = [
    "DATABASE_URL",
    "PAYLOAD_SECRET",
    "PAYLOAD_ADMIN_EMAIL",
    "PAYLOAD_ADMIN_PASSWORD",
  ];
  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`,
    );
  }
}

/**
 * Initialize PayloadCMS and run migrations
 */
async function initializePayload(): Promise<
  Awaited<ReturnType<typeof getPayload>>
> {
  console.log("📦 Initializing PayloadCMS...");

  try {
    const payload = await getPayload({ config });
    console.log("✅ PayloadCMS initialized successfully");
    return payload;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to initialize PayloadCMS: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Check if an admin user already exists
 */
async function adminExists(
  payload: Awaited<ReturnType<typeof getPayload>>,
  email: string,
): Promise<boolean> {
  try {
    const result = await payload.find({
      collection: "users",
      where: {
        email: {
          equals: email,
        },
      },
      limit: 1,
    });

    return result.docs.length > 0;
  } catch (error) {
    // If the users table doesn't exist yet, treat as no admin exists
    if (error instanceof Error && error.message.includes("does not exist")) {
      return false;
    }
    throw error;
  }
}

/**
 * Create the initial admin user
 */
async function createAdminUser(
  payload: Awaited<ReturnType<typeof getPayload>>,
  adminConfig: AdminUserConfig,
): Promise<void> {
  console.log(`👤 Creating admin user: ${adminConfig.email}`);

  try {
    await payload.create({
      collection: "users",
      data: {
        email: adminConfig.email,
        password: adminConfig.password,
        name: adminConfig.name,
        role: "admin",
      },
    });

    console.log("✅ Admin user created successfully");
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to create admin user: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Seed admin user if it doesn't exist (idempotent)
 */
async function seedAdminUser(
  payload: Awaited<ReturnType<typeof getPayload>>,
): Promise<void> {
  console.log("🌱 Checking for admin user...");

  const adminConfig = loadAdminConfig();

  // Check if admin user already exists
  const exists = await adminExists(payload, adminConfig.email);

  if (exists) {
    console.log(
      `ℹ️  Admin user ${adminConfig.email} already exists (skipping)`,
    );
    return;
  }

  // Create admin user
  await createAdminUser(payload, adminConfig);
}

/**
 * Display PayloadCMS configuration info
 */
async function showPayloadInfo(
  payload: Awaited<ReturnType<typeof getPayload>>,
): Promise<void> {
  console.log("\nPayloadCMS Collections:");

  // Get all collections
  const collections = payload.config.collections.map((c) => c.slug);

  for (const collection of collections) {
    const count = await payload.count({
      collection: collection as "users",
    });

    console.log(`  - ${collection} (${count.totalDocs} documents)`);
  }
}

/**
 * Main initialization function
 */
async function main(): Promise<void> {
  console.log("🚀 Starting PayloadCMS initialization...\n");

  try {
    // Step 1: Validate environment
    validateEnvironment();
    console.log("✅ Environment variables validated\n");

    // Step 2: Initialize PayloadCMS (runs migrations automatically)
    const payload = await initializePayload();

    // Step 3: Seed admin user
    await seedAdminUser(payload);

    // Step 4: Show PayloadCMS info
    await showPayloadInfo(payload);

    console.log("\n✅ PayloadCMS initialization complete!");
    console.log("\n📝 Next steps:");
    console.log("   1. Start the development server: pnpm dev");
    console.log("   2. Access the admin panel: http://localhost:3000/admin");
    console.log(`   3. Login with: ${process.env.PAYLOAD_ADMIN_EMAIL}`);

    process.exit(0);
  } catch (error) {
    console.error("\n❌ PayloadCMS initialization failed:");
    if (error instanceof Error) {
      console.error(`   ${error.message}`);
      if (error.stack) {
        console.error("\nStack trace:");
        console.error(error.stack);
      }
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

export { main as initPayload };
