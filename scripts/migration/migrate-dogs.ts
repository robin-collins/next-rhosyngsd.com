/**
 * Dogs Migration Script
 *
 * Migrates dogs from MariaDB to PostgreSQL:
 * - Combines dogsInfo + dogsAddInfo tables
 * - Maps column names
 * - Extracts featured flags from junction tables
 * - Handles name normalization
 */

import * as fs from "fs/promises";
import * as path from "path";
import mysql from "mysql2/promise";
import pg from "pg";
import type { MigrationConfig, MigrationStats } from "./config";
import { createStats, printStats } from "./config";
import {
  yesNoToBoolean,
  sanitizeText,
  convertDate,
  convertTimestamp,
  progressBar,
  formatNumber,
  chunk,
} from "./utils";
import {
  saveCheckpoint,
  loadCheckpoint,
  clearCheckpoint,
  formatCheckpointInfo,
  type CheckpointData,
} from "./checkpoint";

interface SkippedRecord {
  dogID: number;
  name: string | null;
  reason: string;
  batchIndex: number;
  timestamp: string;
}

interface LegacyDog {
  dogID: number;
  Name: string | null;
  Sex: "M" | "F" | null;
  DOB: Date | string | null;
  Sire: string | null;
  Dam: string | null;
  RegNo: string | null;
  Titles: string | null;
  Obedience: string | null;
  Gd: string | null;
  HipScore: string | null;
  ElbowScore: string | null;
  Classification: string | null;
  Certifications: string | null;
  HNEG: string | null;
  activated: "Y" | "N";
  // From dogsAddInfo
  Colour: string | null;
  Owner: string | null;
  Breeder: string | null;
  Imported: string | null;
  MicrochipTattoo: string | null;
  SurveyCritique: string | null;
  Surveyor: string | null;
  FaultsVirtues: string | null;
  BreedingAdvice: string | null;
  Height: string | null;
  EyeColour: string | null;
  LineBreeding: string | null;
  ShowResults: string | null;
  doginfoTSTAMP: Date | string | null;
}

interface FeaturedDog {
  dogID: number;
  ORDER: number;
}

interface TargetDog {
  name: string;
  sex: "M" | "F" | null;
  date_of_birth: string | null;
  sire: string | null;
  dam: string | null;
  registration_number: string | null;
  titles: string | null;
  obedience: string | null;
  grade: string | null;
  hip_score: string | null;
  elbow_score: string | null;
  classification: string | null;
  certifications: string | null;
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
  created_at: string | null;
  updated_at: string | null;
}

/**
 * Migrate dogs table
 */
export async function migrateDogs(
  config: MigrationConfig,
): Promise<MigrationStats> {
  const stats = createStats();
  const MIGRATION_NAME = "dogs";
  const skippedRecords: SkippedRecord[] = [];

  console.log("\n📦 Starting Dogs Migration...\n");

  // Load checkpoint if exists and resumption is enabled
  let checkpoint: CheckpointData | null = null;
  let startBatchIndex = 0;

  if (config.options.resumeFromCheckpoint) {
    checkpoint = await loadCheckpoint(MIGRATION_NAME, {
      checkpointPath: config.options.checkpointPath,
    });

    if (checkpoint) {
      console.log("📍 Found existing checkpoint:");
      console.log(formatCheckpointInfo(checkpoint));
      startBatchIndex = checkpoint.lastBatchIndex + 1;
      stats.migrated = checkpoint.totalMigrated;
      stats.skipped = checkpoint.totalSkipped;
      stats.errors = checkpoint.totalErrors;
      console.log(`Resuming from batch ${startBatchIndex}...\n`);
    }
  }

  // Connect to databases
  const sourceConn = await mysql.createConnection({
    host: config.source.host,
    port: config.source.port,
    user: config.source.user,
    password: config.source.password,
    database: config.source.database,
  });

  const targetPool = new pg.Pool({
    host: config.target.host,
    port: config.target.port,
    user: config.target.user,
    password: config.target.password,
    database: config.target.database,
  });

  try {
    // Fetch featured dogs data
    console.log("Fetching featured dogs...");
    const [studDogs] = await sourceConn.query<FeaturedDog[]>(
      "SELECT dogID, `ORDER` FROM dogsStudDogs",
    );
    const [females] = await sourceConn.query<FeaturedDog[]>(
      "SELECT dogID, `ORDER` FROM dogsFemales",
    );
    const [upcoming] = await sourceConn.query<FeaturedDog[]>(
      "SELECT dogID, `ORDER` FROM dogsupncoming",
    );

    const studDogsMap = new Map(studDogs.map((d) => [d.dogID, d.ORDER]));
    const femalesMap = new Map(females.map((d) => [d.dogID, d.ORDER]));
    const upcomingMap = new Map(upcoming.map((d) => [d.dogID, d.ORDER]));

    console.log(`  - Stud dogs: ${studDogsMap.size}`);
    console.log(`  - Females: ${femalesMap.size}`);
    console.log(`  - Upcoming: ${upcomingMap.size}`);

    // Fetch all dogs with additional info
    console.log("\nFetching dogs from source database...");
    const [dogs] = await sourceConn.query<LegacyDog[]>(`
      SELECT
        di.dogID,
        di.Name,
        di.Sex,
        di.DOB,
        di.Sire,
        di.Dam,
        di.RegNo,
        di.Titles,
        di.Obedience,
        di.Gd,
        di.HipScore,
        di.ElbowScore,
        di.Classification,
        di.Certifications,
        di.HNEG,
        di.activated,
        di.doginfoTSTAMP,
        da.Colour,
        da.Owner,
        da.Breeder,
        da.Imported,
        da.MicrochipTattoo,
        da.SurveyCritique,
        da.Surveyor,
        da.FaultsVirtues,
        da.BreedingAdvice,
        da.Height,
        da.EyeColour,
        da.LineBreeding,
        da.ShowResults
      FROM dogsInfo di
      LEFT JOIN dogsAddInfo da ON di.dogID = da.dogID
      ORDER BY di.dogID
    `);

    stats.total = dogs.length;
    console.log(`Found ${formatNumber(stats.total)} dogs\n`);

    if (config.options.dryRun) {
      console.log("DRY RUN MODE - No data will be written\n");
    }

    // Transform and insert in batches
    const batches = chunk(dogs, config.options.batchSize);
    let processed = 0;

    for (let i = 0; i < batches.length; i++) {
      // Skip batches already processed (from checkpoint)
      if (i < startBatchIndex) {
        processed += batches[i].length;
        continue;
      }

      const batch = batches[i];
      const targetDogs: Array<{ data: TargetDog; sourceDogID: number }> = [];
      let lastDogId = 0;

      for (const dog of batch) {
        lastDogId = dog.dogID; // Track last processed ID

        if (!dog.Name || dog.Name.trim() === "") {
          if (config.options.verbose) {
            console.warn(`⚠ Skipping dog ${dog.dogID}: No name`);
          }
          skippedRecords.push({
            dogID: dog.dogID,
            name: dog.Name,
            reason: "No name or empty name",
            batchIndex: i,
            timestamp: new Date().toISOString(),
          });
          stats.skipped++;
          continue;
        }

        // Determine featured status and display order
        const isStudDog = studDogsMap.has(dog.dogID);
        const isFemale = femalesMap.has(dog.dogID);
        const isUpcoming = upcomingMap.has(dog.dogID);

        // Use the ORDER from the appropriate junction table, default to 100
        let displayOrder = 100;
        if (isStudDog) displayOrder = studDogsMap.get(dog.dogID)!;
        else if (isFemale) displayOrder = femalesMap.get(dog.dogID)!;
        else if (isUpcoming) displayOrder = upcomingMap.get(dog.dogID)!;

        const targetDog: TargetDog = {
          name: sanitizeText(dog.Name) || "",
          sex: dog.Sex || null,
          date_of_birth: convertDate(dog.DOB),
          sire: sanitizeText(dog.Sire),
          dam: sanitizeText(dog.Dam),
          registration_number: sanitizeText(dog.RegNo),
          titles: sanitizeText(dog.Titles),
          obedience: sanitizeText(dog.Obedience),
          grade: sanitizeText(dog.Gd),
          hip_score: sanitizeText(dog.HipScore),
          elbow_score: sanitizeText(dog.ElbowScore),
          classification: sanitizeText(dog.Classification),
          certifications: sanitizeText(dog.Certifications),
          hneg: sanitizeText(dog.HNEG),
          colour: sanitizeText(dog.Colour),
          height: sanitizeText(dog.Height),
          eye_colour: sanitizeText(dog.EyeColour),
          owner: sanitizeText(dog.Owner),
          breeder: sanitizeText(dog.Breeder),
          imported: sanitizeText(dog.Imported),
          microchip_tattoo: sanitizeText(dog.MicrochipTattoo),
          survey_critique: sanitizeText(dog.SurveyCritique),
          surveyor: sanitizeText(dog.Surveyor),
          faults_virtues: sanitizeText(dog.FaultsVirtues),
          breeding_advice: sanitizeText(dog.BreedingAdvice),
          linebreeding: sanitizeText(dog.LineBreeding),
          show_results: sanitizeText(dog.ShowResults),
          is_stud_dog: isStudDog,
          is_female: isFemale,
          is_upcoming: isUpcoming,
          display_order: displayOrder,
          activated: yesNoToBoolean(dog.activated),
          created_at:
            convertTimestamp(dog.doginfoTSTAMP) || new Date().toISOString(),
          updated_at:
            convertTimestamp(dog.doginfoTSTAMP) || new Date().toISOString(),
        };

        targetDogs.push({ data: targetDog, sourceDogID: dog.dogID });
      }

      if (!config.options.dryRun && targetDogs.length > 0) {
        // Deduplicate by name within the batch (keep last occurrence)
        // PostgreSQL's ON CONFLICT DO UPDATE cannot affect the same row twice in one statement
        const uniqueDogs = new Map<
          string,
          { data: TargetDog; sourceDogID: number }
        >();
        const seenNames = new Map<string, number>(); // Track first occurrence index for duplicates

        for (let idx = 0; idx < targetDogs.length; idx++) {
          const entry = targetDogs[idx];
          const nameKey = entry.data.name.toLowerCase();

          if (uniqueDogs.has(nameKey)) {
            // This is a duplicate - the earlier record is being replaced
            const originalIdx = seenNames.get(nameKey)!;
            const originalEntry = targetDogs[originalIdx];
            skippedRecords.push({
              dogID: originalEntry.sourceDogID,
              name: originalEntry.data.name,
              reason: `Duplicate name within batch - superseded by dogID ${entry.sourceDogID}`,
              batchIndex: i,
              timestamp: new Date().toISOString(),
            });
          }

          seenNames.set(nameKey, idx);
          uniqueDogs.set(nameKey, entry);
        }
        const deduplicatedDogs = Array.from(uniqueDogs.values()).map(
          (e) => e.data,
        );

        if (
          config.options.verbose &&
          deduplicatedDogs.length < targetDogs.length
        ) {
          console.log(
            `\n⚠ Batch ${i + 1}: Deduplicated ${targetDogs.length} -> ${deduplicatedDogs.length} dogs`,
          );
        }

        // Build bulk insert query
        const values: (string | boolean | number | null)[] = [];
        const placeholders: string[] = [];
        let paramIndex = 1;

        for (const dog of deduplicatedDogs) {
          const params: (string | boolean | number | null)[] = [
            dog.name,
            dog.sex,
            dog.date_of_birth,
            dog.sire,
            dog.dam,
            dog.registration_number,
            dog.titles,
            dog.obedience,
            dog.grade,
            dog.hip_score,
            dog.elbow_score,
            dog.classification,
            dog.certifications,
            dog.hneg,
            dog.colour,
            dog.height,
            dog.eye_colour,
            dog.owner,
            dog.breeder,
            dog.imported,
            dog.microchip_tattoo,
            dog.survey_critique,
            dog.surveyor,
            dog.faults_virtues,
            dog.breeding_advice,
            dog.linebreeding,
            dog.show_results,
            dog.is_stud_dog,
            dog.is_female,
            dog.is_upcoming,
            dog.display_order,
            dog.activated,
            dog.created_at,
            dog.updated_at,
          ];

          const placeholder = `(${params.map(() => `$${paramIndex++}`).join(", ")})`;
          placeholders.push(placeholder);
          values.push(...params);
        }

        const insertQuery = `
          INSERT INTO dogs (
            name, sex, date_of_birth, sire, dam, registration_number,
            titles, obedience, grade, hip_score, elbow_score,
            classification, certifications, hneg, colour, height, eye_colour,
            owner, breeder, imported, microchip_tattoo,
            survey_critique, surveyor, faults_virtues, breeding_advice,
            linebreeding, show_results,
            is_stud_dog, is_female, is_upcoming, display_order,
            activated, created_at, updated_at
          )
          VALUES ${placeholders.join(", ")}
          ON CONFLICT (name) DO UPDATE SET
            sex = EXCLUDED.sex,
            date_of_birth = EXCLUDED.date_of_birth,
            sire = EXCLUDED.sire,
            dam = EXCLUDED.dam,
            registration_number = EXCLUDED.registration_number,
            titles = EXCLUDED.titles,
            obedience = EXCLUDED.obedience,
            grade = EXCLUDED.grade,
            hip_score = EXCLUDED.hip_score,
            elbow_score = EXCLUDED.elbow_score,
            classification = EXCLUDED.classification,
            certifications = EXCLUDED.certifications,
            hneg = EXCLUDED.hneg,
            colour = EXCLUDED.colour,
            height = EXCLUDED.height,
            eye_colour = EXCLUDED.eye_colour,
            owner = EXCLUDED.owner,
            breeder = EXCLUDED.breeder,
            imported = EXCLUDED.imported,
            microchip_tattoo = EXCLUDED.microchip_tattoo,
            survey_critique = EXCLUDED.survey_critique,
            surveyor = EXCLUDED.surveyor,
            faults_virtues = EXCLUDED.faults_virtues,
            breeding_advice = EXCLUDED.breeding_advice,
            linebreeding = EXCLUDED.linebreeding,
            show_results = EXCLUDED.show_results,
            is_stud_dog = EXCLUDED.is_stud_dog,
            is_female = EXCLUDED.is_female,
            is_upcoming = EXCLUDED.is_upcoming,
            display_order = EXCLUDED.display_order,
            activated = EXCLUDED.activated,
            updated_at = EXCLUDED.updated_at
        `;

        try {
          await targetPool.query(insertQuery, values);
          stats.migrated += deduplicatedDogs.length;
          stats.skipped += targetDogs.length - deduplicatedDogs.length; // duplicates within batch
        } catch (error) {
          console.error(`\n❌ Error inserting batch ${i + 1}:`, error);
          stats.errors += deduplicatedDogs.length;

          if (!config.options.continueOnError) {
            throw error;
          }
        }
      } else {
        stats.migrated += targetDogs.length;
      }

      processed += batch.length;

      // Save checkpoint after each batch (unless dry run)
      if (!config.options.dryRun && config.options.resumeFromCheckpoint) {
        const checkpointData: CheckpointData = {
          migration: MIGRATION_NAME,
          lastBatchIndex: i,
          lastId: lastDogId,
          timestamp: new Date().toISOString(),
          totalProcessed: processed,
          totalMigrated: stats.migrated,
          totalSkipped: stats.skipped,
          totalErrors: stats.errors,
        };

        await saveCheckpoint(checkpointData, {
          checkpointPath: config.options.checkpointPath,
        });

        if (config.options.verbose && i % 10 === 0) {
          console.log(`\n💾 Checkpoint saved at batch ${i}`);
        }
      }

      // Progress update
      if (i % 10 === 0 || i === batches.length - 1) {
        const progress = progressBar(processed, stats.total);
        process.stdout.write(
          `\r${progress} ${formatNumber(processed)}/${formatNumber(stats.total)} dogs`,
        );
      }
    }

    console.log("\n");

    // Clear checkpoint on successful completion
    if (!config.options.dryRun && config.options.resumeFromCheckpoint) {
      await clearCheckpoint({
        checkpointPath: config.options.checkpointPath,
      });
      console.log("✓ Migration complete - checkpoint cleared\n");
    }

    // Write skipped records to file
    if (skippedRecords.length > 0) {
      const outputDir = "./migration-output";
      await fs.mkdir(outputDir, { recursive: true });
      const skippedPath = path.join(outputDir, "skipped.json");
      const skippedOutput = {
        generatedAt: new Date().toISOString(),
        totalSkipped: skippedRecords.length,
        summary: {
          noName: skippedRecords.filter((r) => r.reason.includes("No name"))
            .length,
          duplicates: skippedRecords.filter((r) =>
            r.reason.includes("Duplicate"),
          ).length,
        },
        records: skippedRecords,
      };
      await fs.writeFile(skippedPath, JSON.stringify(skippedOutput, null, 2));
      console.log(`📝 Skipped records written to: ${skippedPath}`);
      console.log(`   - No name: ${skippedOutput.summary.noName} records`);
      console.log(
        `   - Duplicates: ${skippedOutput.summary.duplicates} records\n`,
      );
    }
  } finally {
    await sourceConn.end();
    await targetPool.end();
  }

  printStats(stats, "Dogs Migration");
  return stats;
}
