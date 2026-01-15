#!/usr/bin/env tsx
/**
 * Database seeding script for rhosyngsd.com
 * Seeds test data for development
 *
 * This script will be populated during the migration phase with:
 * - Sample dog records
 * - Sample photos
 * - Test newsletter subscribers
 * - Slideshow configurations
 */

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
 * Seed dog records
 */
async function seedDogs(client: Client): Promise<void> {
  console.log("🐕 Seeding dog records...");

  // TODO: Implement during migration
  // Sample dogs for testing:
  // - Rhosyn stud dogs with pedigree data
  // - Breeding females
  // - Puppies with parent linkage
  // - Dogs with various grades (Ex, VG, G)
  // - Dogs with health scores

  const sampleDogs = [
    {
      name: "Rhosyn Test Stud",
      sex: "M",
      date_of_birth: "2020-01-15",
      registration_number: "TEST001",
      sire: "Test Sire Name",
      dam: "Test Dam Name",
      grade: "Ex",
      hip_score: "3/2",
      elbow_score: "0/0",
      is_stud_dog: true,
      breeding_advice: "Excellent temperament, strong working lines",
    },
    {
      name: "Rhosyn Test Female",
      sex: "F",
      date_of_birth: "2021-03-20",
      registration_number: "TEST002",
      sire: "Test Sire Name 2",
      dam: "Test Dam Name 2",
      grade: "VG",
      hip_score: "4/3",
      elbow_score: "0/0",
      is_female: true,
      breeding_advice: "Beautiful markings, excellent conformation",
    },
  ];

  for (const dog of sampleDogs) {
    await client.query(
      `INSERT INTO dogs (
        name, sex, date_of_birth, registration_number,
        sire, dam, grade, hip_score, elbow_score,
        is_stud_dog, is_female, breeding_advice
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      ON CONFLICT DO NOTHING`,
      [
        dog.name,
        dog.sex,
        dog.date_of_birth,
        dog.registration_number,
        dog.sire,
        dog.dam,
        dog.grade,
        dog.hip_score,
        dog.elbow_score,
        dog.is_stud_dog || false,
        dog.is_female || false,
        dog.breeding_advice,
      ],
    );
  }

  console.log(`  ✅ Seeded ${sampleDogs.length} sample dogs`);
}

/**
 * Seed slideshow configuration
 */
async function seedSlideshows(client: Client): Promise<void> {
  console.log("🖼️  Seeding slideshow configuration...");

  // TODO: Implement during migration
  // - Create frontpage slideshow
  // - Add sample photos (after PayloadCMS migration)

  await client.query(
    `INSERT INTO slideshows (name, description, is_frontpage)
     VALUES ($1, $2, $3)
     ON CONFLICT DO NOTHING`,
    ["Front Page Slideshow", "Main slideshow for the home page", true],
  );

  console.log("  ✅ Seeded slideshow configuration");
}

/**
 * Seed newsletter subscribers (test data)
 */
async function seedNewsletterSubscribers(client: Client): Promise<void> {
  console.log("📧 Seeding newsletter subscribers...");

  // TODO: Real subscriber migration happens in separate migration script
  // This just creates test data for development

  const testSubscribers = [
    {
      email: "test1@example.com",
      name: "Test Subscriber 1",
    },
    {
      email: "test2@example.com",
      name: "Test Subscriber 2",
    },
  ];

  for (const subscriber of testSubscribers) {
    await client.query(
      `INSERT INTO newsletter_subscribers (email, name)
       VALUES ($1, $2)
       ON CONFLICT (email) DO NOTHING`,
      [subscriber.email, subscriber.name],
    );
  }

  console.log(`  ✅ Seeded ${testSubscribers.length} test subscribers`);
}

/**
 * Main seeding function
 */
async function main(): Promise<void> {
  console.log("🌱 Seeding rhosyngsd.com database...\n");

  const config = loadConfig();
  const client = new Client(config);

  try {
    await client.connect();
    console.log("✅ Connected to database\n");

    // Seed data in order
    await seedDogs(client);
    await seedSlideshows(client);
    await seedNewsletterSubscribers(client);

    console.log("\n✅ Database seeding complete!");
    console.log("\n⚠️  Note: This script contains placeholder data.");
    console.log("   Full data migration happens in the migration phase.");

    process.exit(0);
  } catch (error) {
    console.error("\n❌ Database seeding failed:");
    if (error instanceof Error) {
      console.error(`   ${error.message}`);
      console.error(`   ${error.stack}`);
    } else {
      console.error(error);
    }
    process.exit(1);
  } finally {
    await client.end();
  }
}

// Run if executed directly
if (require.main === module) {
  main();
}

export { main as seedDatabase };
