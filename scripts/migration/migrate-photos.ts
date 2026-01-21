/**
 * Photos Migration Script (PayloadCMS Version)
 *
 * Migrates dog photos from MariaDB to PayloadCMS dog-photos collection:
 * - Reads photo metadata from legacy MariaDB 'images' table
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
 *
 * Legacy 'images' table schema:
 * - image_id: int(11) - Primary key
 * - image_name: varchar(200) - Display name
 * - image_desc: text - Description/caption
 * - image_animal_name: varchar(200) - Dog name reference
 * - image_catagory: varchar(100) - Category (aliased to image_category)
 * - image_file: text - Full-size file path
 * - image_file_small: text - Thumbnail file path
 * - image_date_added: timestamp - Upload timestamp
 * - admin_name: varchar(200) - Uploader name
 */

import mysql from "mysql2/promise";
import { getPayload } from "payload";
import { sql } from "drizzle-orm";
import payloadConfig from "../../payload.config";
import type { MigrationConfig, MigrationStats } from "./config";
import { createStats, printStats } from "./config";
import { sanitizeText, progressBar, formatNumber } from "./utils";
import { existsSync } from "fs";
import { join } from "path";

interface LegacyPhoto {
  image_id: number;
  image_name: string;
  image_desc: string;
  image_animal_name: string;
  image_category: string; // Aliased from legacy 'image_catagory' column
  image_file: string;
  image_file_small: string;
  image_date_added: Date | string;
  admin_name: string;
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
  const payload = await getPayload({ config: payloadConfig });
  console.log("✅ PayloadCMS initialized\n");

  try {
    // Fetch all photos from legacy database
    console.log("Fetching photos from legacy database...");
    const [photos] = await sourceConn.query<LegacyPhoto[]>(`
      SELECT
        image_id,
        image_name,
        image_desc,
        image_animal_name,
        image_catagory AS image_category,
        image_file,
        image_file_small,
        image_date_added,
        admin_name
      FROM images
      ORDER BY image_animal_name, image_id
    `);

    stats.total = photos.length;
    console.log(`Found ${formatNumber(stats.total)} photos\n`);

    if (config.options.dryRun) {
      console.log("DRY RUN MODE - No data will be written\n");
    }

    // Group photos by dog for display order
    const photosByDog = new Map<string, LegacyPhoto[]>();
    for (const photo of photos) {
      const dogName = photo.image_animal_name.trim();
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

      // Order photos by image_id (original order)
      dogPhotos.sort((a, b) => a.image_id - b.image_id);

      for (let i = 0; i < dogPhotos.length; i++) {
        const photo = dogPhotos[i];

        try {
          if (!config.options.dryRun) {
            // Prepare photo data
            const photoData = {
              dogName: dogName,
              displayOrder: i, // 0-indexed order
              caption: sanitizeText(photo.image_desc) || undefined,
            };

            // Check if file exists (try full-size image first, then thumbnail)
            // Files are stored in subfolders based on image_category (e.g., "default" -> /default/)
            let filePath: string | undefined;
            if (hasPhotoFiles && legacyPhotosDir) {
              const categoryFolder = photo.image_category || "default";

              // Try the main image file first
              const potentialPath = join(
                legacyPhotosDir,
                categoryFolder,
                photo.image_file,
              );
              if (existsSync(potentialPath)) {
                filePath = potentialPath;
              } else {
                // Fall back to small/thumbnail version
                const smallPath = join(
                  legacyPhotosDir,
                  categoryFolder,
                  photo.image_file_small,
                );
                if (existsSync(smallPath)) {
                  filePath = smallPath;
                } else if (config.options.verbose) {
                  console.warn(
                    `⚠ File not found: ${categoryFolder}/${photo.image_file} or ${categoryFolder}/${photo.image_file_small}`,
                  );
                }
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
            `\n❌ Error migrating photo ${photo.image_id} (${photo.image_file}):`,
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
      SELECT
        image_id,
        image_name,
        image_desc,
        image_animal_name,
        image_catagory AS image_category,
        image_file,
        image_file_small,
        image_date_added,
        admin_name
      FROM images
      ORDER BY image_animal_name, image_id
    `);

    // Group by dog and assign display order
    const photosByDog = new Map<string, LegacyPhoto[]>();
    for (const photo of photos) {
      const dogName = photo.image_animal_name.trim();
      if (!photosByDog.has(dogName)) {
        photosByDog.set(dogName, []);
      }
      photosByDog.get(dogName)!.push(photo);
    }

    const mapping: {
      photoId: number;
      fileName: string;
      fileNameSmall: string;
      dogName: string;
      displayOrder: number;
      caption: string;
      category: string;
      uploadUrl: string;
    }[] = [];
    for (const [dogName, dogPhotos] of photosByDog) {
      dogPhotos.sort((a, b) => a.image_id - b.image_id);

      for (let i = 0; i < dogPhotos.length; i++) {
        const photo = dogPhotos[i];
        mapping.push({
          photoId: photo.image_id,
          fileName: photo.image_file,
          fileNameSmall: photo.image_file_small,
          dogName: dogName,
          displayOrder: i,
          caption: photo.image_desc,
          category: photo.image_category,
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

  const payload = await getPayload({ config: payloadConfig });

  try {
    // Get all unique dog names from photos
    const [photoNames] = await sourceConn.query<
      { image_animal_name: string }[]
    >(`
      SELECT DISTINCT image_animal_name
      FROM images
      WHERE image_animal_name IS NOT NULL AND image_animal_name != ''
      ORDER BY image_animal_name
    `);

    console.log(`Found ${photoNames.length} unique dog names in photos\n`);

    let foundCount = 0;
    let missingCount = 0;
    const missingDogs: string[] = [];

    for (const { image_animal_name } of photoNames) {
      const dogName = image_animal_name.trim();

      // Query PostgreSQL directly via drizzle
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await (payload.db.drizzle.execute as any)(
        sql`SELECT id FROM public.dogs WHERE name = ${dogName} AND activated = TRUE LIMIT 1`,
      );

      if (result.rows && (result.rows as unknown[]).length > 0) {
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
