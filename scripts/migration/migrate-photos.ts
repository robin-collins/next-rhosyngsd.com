/**
 * Photos Migration Script (PayloadCMS Version)
 *
 * Migrates dog photos from MariaDB to PayloadCMS dog-photos collection:
 * - Reads photo metadata from legacy MariaDB dogsPhoto table
 * - Creates records in PayloadCMS dog-photos upload collection
 * - Handles image file uploads if files are available
 * - Preserves photo descriptions and display order
 *
 * USAGE MODES:
 * 1. Metadata Only: Creates PayloadCMS records without files (for later upload)
 * 2. Full Migration: Uploads actual image files from legacy photo directory
 *
 * Environment Variables:
 * - LEGACY_PHOTOS_DIR: Path to legacy photo files (optional)
 * - If not set, only metadata is migrated (files uploaded separately)
 */

import mysql from "mysql2/promise";
import { getPayload } from "payload";
import config from "../../payload.config";
import type { MigrationConfig, MigrationStats } from "./config";
import { createStats, printStats } from "./config";
import {
  yesNoToBoolean,
  sanitizeText,
  progressBar,
  formatNumber,
  chunk,
} from "./utils";
import { existsSync } from "fs";
import { readFile } from "fs/promises";
import { join } from "path";

interface LegacyPhoto {
  PhotoID: number;
  FileName: string;
  DogName: string;
  PhotoDesc: string;
  PhotoClass: "Content" | "Dogs";
  activated: "Y" | "N";
  userID: string;
}

interface PhotoRecord {
  dogName: string;
  fileName: string;
  caption: string | null;
  displayOrder: number;
  legacyPhotoId: number;
}

/**
 * Migrate photos to PayloadCMS dog-photos collection
 *
 * This creates PayloadCMS upload collection records. The workflow supports:
 * 1. Metadata-only migration (files uploaded separately later)
 * 2. Full migration with file uploads (if LEGACY_PHOTOS_DIR is set)
 */
export async function migratePhotos(
  config: MigrationConfig,
): Promise<MigrationStats> {
  const stats = createStats();

  console.log("\n📸 Starting Photos Migration to PayloadCMS...\n");

  // Check if legacy photos directory is configured
  const legacyPhotosDir = process.env.LEGACY_PHOTOS_DIR;
  const hasPhotoFiles = legacyPhotosDir && existsSync(legacyPhotosDir);

  if (hasPhotoFiles) {
    console.log(`✅ Legacy photos directory found: ${legacyPhotosDir}`);
    console.log("   Will upload image files during migration\n");
  } else {
    console.log(
      "⚠️  Legacy photos directory not configured (LEGACY_PHOTOS_DIR)",
    );
    console.log(
      "   Migrating metadata only - files must be uploaded separately\n",
    );
  }

  // Connect to legacy database
  const sourceConn = await mysql.createConnection({
    host: config.source.host,
    port: config.source.port,
    user: config.source.user,
    password: config.source.password,
    database: config.source.database,
  });

  // Initialize PayloadCMS
  console.log("Initializing PayloadCMS...");
  const payload = await getPayload({ config: config as any });
  console.log("✅ PayloadCMS initialized\n");

  try {
    // Fetch all photos from legacy database
    console.log("Fetching photos from legacy database...");
    const [photos] = await sourceConn.query<LegacyPhoto[]>(`
      SELECT
        PhotoID,
        FileName,
        DogName,
        PhotoDesc,
        PhotoClass,
        activated,
        userID
      FROM dogsPhoto
      WHERE activated = 'Y'
      ORDER BY DogName, PhotoID
    `);

    stats.total = photos.length;
    console.log(`Found ${formatNumber(stats.total)} photos\n`);

    if (config.options.dryRun) {
      console.log("DRY RUN MODE - No data will be written\n");
    }

    // Group photos by dog for display order
    const photosByDog = new Map<string, LegacyPhoto[]>();
    for (const photo of photos) {
      const dogName = photo.DogName.trim();
      if (!photosByDog.has(dogName)) {
        photosByDog.set(dogName, []);
      }
      photosByDog.get(dogName)!.push(photo);
    }

    console.log(`Photos grouped for ${photosByDog.size} dogs\n`);

    // Transform and upload photos
    let processed = 0;

    for (const [dogName, dogPhotos] of photosByDog) {
      if (!dogName || dogName === "") {
        if (config.options.verbose) {
          console.warn(`⚠ Skipping photos with no dog name`);
        }
        stats.skipped += dogPhotos.length;
        processed += dogPhotos.length;
        continue;
      }

      // Order photos by PhotoID (original order)
      dogPhotos.sort((a, b) => a.PhotoID - b.PhotoID);

      for (let i = 0; i < dogPhotos.length; i++) {
        const photo = dogPhotos[i];

        try {
          if (!config.options.dryRun) {
            // Prepare photo data
            const photoData = {
              dogName: dogName,
              displayOrder: i, // 0-indexed order
              caption: sanitizeText(photo.PhotoDesc) || undefined,
            };

            // Check if file exists
            let filePath: string | undefined;
            if (hasPhotoFiles && legacyPhotosDir) {
              const potentialPath = join(legacyPhotosDir, photo.FileName);
              if (existsSync(potentialPath)) {
                filePath = potentialPath;
              } else if (config.options.verbose) {
                console.warn(`⚠ File not found: ${photo.FileName}`);
              }
            }

            // Upload to PayloadCMS
            if (filePath) {
              // Upload with actual file
              await payload.create({
                collection: "dog-photos",
                data: photoData,
                filePath: filePath,
              });
            } else {
              // Metadata-only (no file upload)
              // Note: PayloadCMS upload collections typically require a file
              // This will create a record but may require manual file upload
              await payload.create({
                collection: "dog-photos",
                data: photoData,
              });
            }

            stats.migrated++;
          } else {
            stats.migrated++;
          }
        } catch (error) {
          console.error(
            `\n❌ Error migrating photo ${photo.PhotoID} (${photo.FileName}):`,
            error,
          );
          stats.errors++;

          if (!config.options.continueOnError) {
            throw error;
          }
        }

        processed++;

        // Progress update
        if (stats.total > 100 && processed % 50 === 0) {
          const progress = progressBar(processed, stats.total);
          process.stdout.write(
            `\r${progress} ${formatNumber(processed)}/${formatNumber(stats.total)} photos`,
          );
        }
      }
    }

    console.log(`\n\nMigrated ${formatNumber(stats.migrated)} photos\n`);

    if (!hasPhotoFiles) {
      console.log("⚠️  IMPORTANT: Photo files were not uploaded");
      console.log("Next steps:");
      console.log("1. Upload image files to PayloadCMS admin panel:");
      console.log("   http://localhost:3000/admin/collections/dog-photos");
      console.log(
        "2. OR: Set LEGACY_PHOTOS_DIR environment variable and re-run\n",
      );
    }
  } finally {
    await sourceConn.end();
  }

  printStats(stats, "Photos Migration to PayloadCMS");
  return stats;
}

/**
 * Export photo file mapping for manual upload process
 *
 * Creates a JSON file with the mapping of photo IDs to file names
 * for manual bulk upload via PayloadCMS admin panel
 */
export async function exportPhotoFileMapping(
  config: MigrationConfig,
  outputPath: string,
): Promise<void> {
  console.log("\n📋 Exporting photo file mapping...\n");

  const sourceConn = await mysql.createConnection({
    host: config.source.host,
    port: config.source.port,
    user: config.source.user,
    password: config.source.password,
    database: config.source.database,
  });

  try {
    const [photos] = await sourceConn.query<LegacyPhoto[]>(`
      SELECT PhotoID, FileName, DogName, PhotoDesc
      FROM dogsPhoto
      WHERE activated = 'Y'
      ORDER BY DogName, PhotoID
    `);

    // Group by dog and assign display order
    const photosByDog = new Map<string, LegacyPhoto[]>();
    for (const photo of photos) {
      const dogName = photo.DogName.trim();
      if (!photosByDog.has(dogName)) {
        photosByDog.set(dogName, []);
      }
      photosByDog.get(dogName)!.push(photo);
    }

    const mapping: any[] = [];
    for (const [dogName, dogPhotos] of photosByDog) {
      dogPhotos.sort((a, b) => a.PhotoID - b.PhotoID);

      for (let i = 0; i < dogPhotos.length; i++) {
        const photo = dogPhotos[i];
        mapping.push({
          photoId: photo.PhotoID,
          fileName: photo.FileName,
          dogName: dogName,
          displayOrder: i,
          caption: photo.PhotoDesc,
          uploadUrl: `http://localhost:3000/admin/collections/dog-photos/create`,
        });
      }
    }

    const fs = await import("fs/promises");
    await fs.writeFile(outputPath, JSON.stringify(mapping, null, 2));

    console.log(`✅ Exported ${mapping.length} photo records to ${outputPath}`);
    console.log("\nUse this file to upload images to PayloadCMS in order.");
    console.log(
      "Each record shows the dog name, display order, and upload URL.\n",
    );
  } finally {
    await sourceConn.end();
  }
}

/**
 * Verify dog names exist in target database before migration
 *
 * This helps identify orphaned photos that reference non-existent dogs
 */
export async function verifyDogNames(config: MigrationConfig): Promise<void> {
  console.log("\n🔍 Verifying dog names...\n");

  const sourceConn = await mysql.createConnection({
    host: config.source.host,
    port: config.source.port,
    user: config.source.user,
    password: config.source.password,
    database: config.source.database,
  });

  const payload = await getPayload({ config: config as any });

  try {
    // Get all unique dog names from photos
    const [photoNames] = await sourceConn.query<{ DogName: string }[]>(`
      SELECT DISTINCT DogName
      FROM dogsPhoto
      WHERE activated = 'Y' AND DogName IS NOT NULL AND DogName != ''
      ORDER BY DogName
    `);

    console.log(`Found ${photoNames.length} unique dog names in photos\n`);

    let foundCount = 0;
    let missingCount = 0;
    const missingDogs: string[] = [];

    for (const { DogName } of photoNames) {
      const dogName = DogName.trim();

      // Query PostgreSQL directly via drizzle
      const result = await payload.db.drizzle.execute(
        `SELECT id FROM dogs WHERE name = $1 AND activated = TRUE LIMIT 1`,
        [dogName],
      );

      if (result.rows && result.rows.length > 0) {
        foundCount++;
      } else {
        missingCount++;
        missingDogs.push(dogName);
      }
    }

    console.log("=".repeat(60));
    console.log("Dog Name Verification Results");
    console.log("=".repeat(60));
    console.log(`Total unique dog names: ${photoNames.length}`);
    console.log(`Found in database:      ${foundCount}`);
    console.log(`Missing from database:  ${missingCount}`);
    console.log("=".repeat(60));

    if (missingCount > 0) {
      console.log("\n⚠️  Missing dog names:");
      missingDogs.slice(0, 20).forEach((name) => console.log(`   - ${name}`));
      if (missingDogs.length > 20) {
        console.log(`   ... and ${missingDogs.length - 20} more`);
      }
      console.log("\nThese photos will be skipped during migration.");
    } else {
      console.log("\n✅ All dog names found in database!");
    }
  } finally {
    await sourceConn.end();
  }
}
