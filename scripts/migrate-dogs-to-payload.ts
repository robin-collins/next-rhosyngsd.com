/**
 * Migration Script: Import dogs from PostgreSQL to PayloadCMS
 *
 * Reads 53k records from public.dogs table and inserts them
 * into the PayloadCMS Dogs collection.
 *
 * Usage:
 *   pnpm tsx scripts/migrate-dogs-to-payload.ts
 *
 * Options:
 *   --dry-run    Preview without inserting
 *   --batch=N    Batch size (default: 100)
 *   --skip=N     Skip first N records
 *   --limit=N    Limit to N records
 */

import { getPayload } from "payload";
import config from "../payload.config";
import { Pool } from "pg";

// Parse CLI arguments
const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const batchSize = parseInt(args.find((a) => a.startsWith("--batch="))?.split("=")[1] || "100");
const skip = parseInt(args.find((a) => a.startsWith("--skip="))?.split("=")[1] || "0");
const limit = parseInt(args.find((a) => a.startsWith("--limit="))?.split("=")[1] || "0");

interface LegacyDog {
  id: number;
  name: string;
  sex: string | null;
  date_of_birth: Date | null;
  registration_number: string | null;
  sire: string | null;
  dam: string | null;
  titles: string | null;
  obedience: string | null;
  grade: string | null;
  classification: string | null;
  certifications: string | null;
  hip_score: string | null;
  elbow_score: string | null;
  hneg: string | null;
  colour: string | null;
  height: string | null;
  eye_colour: string | null;
  owner: string | null;
  breeder: string | null;
  imported: string | null;
  microchip_tattoo: string | null;
  survey_critique: string | null;
  surveyor: string | null;
  faults_virtues: string | null;
  breeding_advice: string | null;
  linebreeding: string | null;
  show_results: string | null;
  is_stud_dog: boolean;
  is_female: boolean;
  is_upcoming: boolean;
  display_order: number;
  activated: boolean;
}

async function migrate() {
  console.log("=".repeat(60));
  console.log("Dogs Migration: PostgreSQL → PayloadCMS");
  console.log("=".repeat(60));
  console.log(`Dry run: ${dryRun}`);
  console.log(`Batch size: ${batchSize}`);
  console.log(`Skip: ${skip}`);
  console.log(`Limit: ${limit || "none"}`);
  console.log("");

  // Initialize PayloadCMS
  console.log("Initializing PayloadCMS...");
  const payload = await getPayload({ config });

  // Connect to PostgreSQL directly for reading legacy data
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    // Get total count
    const countResult = await pool.query("SELECT COUNT(*) as total FROM public.dogs");
    const totalRecords = parseInt(countResult.rows[0].total);
    console.log(`Total records in public.dogs: ${totalRecords}`);

    // Build query with skip/limit
    let query = "SELECT * FROM public.dogs ORDER BY id";
    const queryParams: number[] = [];

    if (limit > 0) {
      query += ` LIMIT $${queryParams.length + 1}`;
      queryParams.push(limit);
    }

    if (skip > 0) {
      query += ` OFFSET $${queryParams.length + 1}`;
      queryParams.push(skip);
    }

    // Fetch all records
    console.log("Fetching records from public.dogs...");
    const result = await pool.query<LegacyDog>(query, queryParams);
    const dogs = result.rows;
    console.log(`Fetched ${dogs.length} records to migrate`);
    console.log("");

    if (dryRun) {
      console.log("[DRY RUN] Would migrate the following records:");
      dogs.slice(0, 5).forEach((dog) => {
        console.log(`  - ${dog.id}: ${dog.name} (${dog.sex || "?"})`);
      });
      if (dogs.length > 5) {
        console.log(`  ... and ${dogs.length - 5} more`);
      }
      console.log("");
      console.log("[DRY RUN] No records were inserted.");
      return;
    }

    // Migrate in batches
    let migrated = 0;
    let errors = 0;
    const errorLog: { id: number; name: string; error: string }[] = [];

    for (let i = 0; i < dogs.length; i += batchSize) {
      const batch = dogs.slice(i, i + batchSize);
      console.log(`Processing batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(dogs.length / batchSize)} (records ${i + 1}-${i + batch.length})...`);

      for (const dog of batch) {
        try {
          // Check if already exists (by legacyId or name)
          const existing = await payload.find({
            collection: "dogs",
            where: {
              or: [
                { legacyId: { equals: dog.id } },
                { name: { equals: dog.name } },
              ],
            },
            limit: 1,
          });

          if (existing.docs.length > 0) {
            console.log(`  Skipping ${dog.id}: ${dog.name} (already exists)`);
            continue;
          }

          // Transform and insert
          await payload.create({
            collection: "dogs",
            data: {
              name: dog.name,
              sex: dog.sex as "M" | "F" | undefined,
              dateOfBirth: dog.date_of_birth?.toISOString() || undefined,
              registrationNumber: dog.registration_number || undefined,
              sire: dog.sire || undefined,
              dam: dog.dam || undefined,
              titles: dog.titles || undefined,
              obedience: dog.obedience || undefined,
              grade: dog.grade || undefined,
              classification: dog.classification || undefined,
              certifications: dog.certifications || undefined,
              hipScore: dog.hip_score || undefined,
              elbowScore: dog.elbow_score || undefined,
              hneg: dog.hneg || undefined,
              colour: dog.colour || undefined,
              height: dog.height || undefined,
              eyeColour: dog.eye_colour || undefined,
              owner: dog.owner || undefined,
              breeder: dog.breeder || undefined,
              imported: dog.imported || undefined,
              microchipTattoo: dog.microchip_tattoo || undefined,
              surveyCritique: dog.survey_critique || undefined,
              surveyor: dog.surveyor || undefined,
              faultsVirtues: dog.faults_virtues || undefined,
              breedingAdvice: dog.breeding_advice || undefined,
              linebreeding: dog.linebreeding || undefined,
              showResults: dog.show_results || undefined,
              isStudDog: dog.is_stud_dog,
              isFemale: dog.is_female,
              isUpcoming: dog.is_upcoming,
              displayOrder: dog.display_order,
              activated: dog.activated,
              legacyId: dog.id,
            },
          });

          migrated++;
        } catch (err) {
          errors++;
          const errorMsg = err instanceof Error ? err.message : String(err);
          errorLog.push({ id: dog.id, name: dog.name, error: errorMsg });
          console.error(`  Error migrating ${dog.id}: ${dog.name} - ${errorMsg}`);
        }
      }

      // Progress update
      const progress = Math.round(((i + batch.length) / dogs.length) * 100);
      console.log(`  Progress: ${progress}% (${migrated} migrated, ${errors} errors)`);
    }

    // Summary
    console.log("");
    console.log("=".repeat(60));
    console.log("Migration Complete");
    console.log("=".repeat(60));
    console.log(`Total processed: ${dogs.length}`);
    console.log(`Successfully migrated: ${migrated}`);
    console.log(`Errors: ${errors}`);

    if (errorLog.length > 0) {
      console.log("");
      console.log("Errors:");
      errorLog.slice(0, 20).forEach((e) => {
        console.log(`  - ${e.id}: ${e.name} - ${e.error}`);
      });
      if (errorLog.length > 20) {
        console.log(`  ... and ${errorLog.length - 20} more errors`);
      }
    }
  } finally {
    await pool.end();
    process.exit(0);
  }
}

migrate().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
