/**
 * Photos Migration Script
 *
 * Migrates dog photos from MariaDB to PostgreSQL:
 * - Creates PayloadCMS media records (placeholder - actual file upload separate)
 * - Creates dog_photos records linking to PayloadCMS media
 * - Preserves photo descriptions and display order
 *
 * NOTE: This creates the database records. Actual image files need to be
 * uploaded to PayloadCMS separately and media_id values updated.
 */

import mysql from 'mysql2/promise';
import pg from 'pg';
import type { MigrationConfig, MigrationStats } from './config';
import { createStats, printStats } from './config';
import {
  yesNoToBoolean,
  sanitizeText,
  progressBar,
  formatNumber,
  chunk,
} from './utils';

interface LegacyPhoto {
  PhotoID: number;
  FileName: string;
  DogName: string;
  PhotoDesc: string;
  PhotoClass: 'Content' | 'Dogs';
  activated: 'Y' | 'N';
  userID: string;
}

interface TargetPhoto {
  dog_name: string;
  payload_media_id: number;
  description: string | null;
  photo_class: string;
  display_order: number;
  activated: boolean;
}

/**
 * Migrate photos
 *
 * This creates placeholder records. The actual workflow is:
 * 1. Run this migration to create records with placeholder media IDs
 * 2. Bulk upload images to PayloadCMS (separate process)
 * 3. Run update script to map file names to PayloadCMS media IDs
 */
export async function migratePhotos(
  config: MigrationConfig
): Promise<MigrationStats> {
  const stats = createStats();

  console.log('\n📸 Starting Photos Migration...\n');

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
    // Fetch all photos
    console.log('Fetching photos from source database...');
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
      ORDER BY DogName, PhotoID
    `);

    stats.total = photos.length;
    console.log(`Found ${formatNumber(stats.total)} photos\n`);

    if (config.options.dryRun) {
      console.log('DRY RUN MODE - No data will be written\n');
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

    // Transform photos
    const targetPhotos: TargetPhoto[] = [];
    let processed = 0;

    for (const [dogName, dogPhotos] of photosByDog) {
      if (!dogName || dogName === '') {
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

        const targetPhoto: TargetPhoto = {
          dog_name: dogName,
          // Placeholder - will be updated after PayloadCMS upload
          // Using negative PhotoID to distinguish from real PayloadCMS IDs
          payload_media_id: -photo.PhotoID,
          description: sanitizeText(photo.PhotoDesc),
          photo_class: photo.PhotoClass || 'Dogs',
          display_order: i, // 0-indexed order
          activated: yesNoToBoolean(photo.activated),
        };

        targetPhotos.push(targetPhoto);
      }

      processed += dogPhotos.length;

      // Progress update
      if (photosByDog.size > 100 && processed % 500 === 0) {
        const progress = progressBar(processed, stats.total);
        process.stdout.write(`\r${progress} ${formatNumber(processed)}/${formatNumber(stats.total)} photos`);
      }
    }

    console.log(
      `\nTransformed ${formatNumber(targetPhotos.length)} photos for ${photosByDog.size} dogs\n`
    );

    if (!config.options.dryRun && targetPhotos.length > 0) {
      // Insert in batches
      const batches = chunk(targetPhotos, config.options.batchSize);

      for (let i = 0; i < batches.length; i++) {
        const batch = batches[i];
        const values: any[] = [];
        const placeholders: string[] = [];
        let paramIndex = 1;

        for (const photo of batch) {
          const params = [
            photo.dog_name,
            photo.payload_media_id,
            photo.description,
            photo.photo_class,
            photo.display_order,
            photo.activated,
          ];

          const placeholder = `(${params.map(() => `$${paramIndex++}`).join(', ')})`;
          placeholders.push(placeholder);
          values.push(...params);
        }

        const insertQuery = `
          INSERT INTO dog_photos (
            dog_name,
            payload_media_id,
            description,
            photo_class,
            display_order,
            activated
          )
          VALUES ${placeholders.join(', ')}
          ON CONFLICT (dog_name, payload_media_id) DO UPDATE SET
            description = EXCLUDED.description,
            photo_class = EXCLUDED.photo_class,
            display_order = EXCLUDED.display_order,
            activated = EXCLUDED.activated
        `;

        try {
          await targetPool.query(insertQuery, values);
          stats.migrated += batch.length;
        } catch (error) {
          console.error(`\n❌ Error inserting photo batch ${i + 1}:`, error);
          stats.errors += batch.length;

          if (!config.options.continueOnError) {
            throw error;
          }
        }

        // Progress update
        if (i % 10 === 0 || i === batches.length - 1) {
          const progress = progressBar(stats.migrated, targetPhotos.length);
          process.stdout.write(
            `\rInserting: ${progress} ${formatNumber(stats.migrated)}/${formatNumber(targetPhotos.length)}`
          );
        }
      }
      console.log('\n');
    } else if (config.options.dryRun) {
      stats.migrated = targetPhotos.length;
    }

    console.log('\n⚠ IMPORTANT: Photo files need to be uploaded to PayloadCMS');
    console.log('After uploading, run the update script to map media IDs:');
    console.log('  pnpm tsx scripts/migration/update-photo-media-ids.ts\n');
  } finally {
    await sourceConn.end();
    await targetPool.end();
  }

  printStats(stats, 'Photos Migration');
  return stats;
}

/**
 * Export photo file mapping for upload process
 *
 * Creates a JSON file with the mapping of photo IDs to file names
 * for the bulk upload process
 */
export async function exportPhotoFileMapping(
  config: MigrationConfig,
  outputPath: string
): Promise<void> {
  console.log('\n📋 Exporting photo file mapping...\n');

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
      ORDER BY PhotoID
    `);

    const mapping = photos.map((p) => ({
      photoId: p.PhotoID,
      fileName: p.FileName,
      dogName: p.DogName,
      description: p.PhotoDesc,
    }));

    const fs = await import('fs/promises');
    await fs.writeFile(outputPath, JSON.stringify(mapping, null, 2));

    console.log(`✅ Exported ${mapping.length} photo records to ${outputPath}`);
    console.log('\nUse this file to upload images to PayloadCMS in order.');
  } finally {
    await sourceConn.end();
  }
}
