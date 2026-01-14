/**
 * Update Photo Media IDs Script
 *
 * After uploading images to PayloadCMS, this script updates the dog_photos
 * records to use the correct PayloadCMS media IDs instead of placeholders.
 *
 * Usage:
 *   pnpm tsx scripts/migration/update-photo-media-ids.ts <mapping-file>
 *
 * The mapping file should be a JSON file with the structure:
 *   [
 *     { "oldPhotoId": 123, "payloadMediaId": 456, "fileName": "dog.jpg" },
 *     ...
 *   ]
 */

import pg from 'pg';
import * as fs from 'fs/promises';
import { getConfig } from './config';
import { formatNumber } from './utils';

interface MediaMapping {
  oldPhotoId: number;
  payloadMediaId: number;
  fileName: string;
}

/**
 * Update photo media IDs
 */
async function updatePhotoMediaIds(
  mappingFile: string,
  dryRun: boolean = false
): Promise<void> {
  console.log('\n🔄 Updating Photo Media IDs...\n');

  // Read mapping file
  const mappingData = await fs.readFile(mappingFile, 'utf-8');
  const mappings: MediaMapping[] = JSON.parse(mappingData);

  console.log(`Loaded ${formatNumber(mappings.length)} mappings from ${mappingFile}\n`);

  if (dryRun) {
    console.log('DRY RUN MODE - No data will be updated\n');
  }

  // Connect to target database
  const config = getConfig();
  const pool = new pg.Pool({
    host: config.target.host,
    port: config.target.port,
    user: config.target.user,
    password: config.target.password,
    database: config.target.database,
  });

  try {
    let updated = 0;
    let notFound = 0;
    let errors = 0;

    for (let i = 0; i < mappings.length; i++) {
      const mapping = mappings[i];
      const oldMediaId = -mapping.oldPhotoId; // We used negative IDs as placeholders

      try {
        if (!dryRun) {
          const result = await pool.query(
            `UPDATE dog_photos
             SET payload_media_id = $1
             WHERE payload_media_id = $2`,
            [mapping.payloadMediaId, oldMediaId]
          );

          if (result.rowCount === 0) {
            notFound++;
            console.warn(`⚠ No photo found with placeholder ID ${oldMediaId} (${mapping.fileName})`);
          } else {
            updated += result.rowCount;
          }
        } else {
          updated++;
        }
      } catch (error) {
        errors++;
        console.error(`❌ Error updating photo ${mapping.oldPhotoId}:`, error);
      }

      // Progress update
      if (i % 100 === 0 || i === mappings.length - 1) {
        process.stdout.write(
          `\rProgress: ${i + 1}/${mappings.length} (${Math.round(((i + 1) / mappings.length) * 100)}%)`
        );
      }
    }

    console.log('\n');
    console.log('='.repeat(60));
    console.log('Update Summary');
    console.log('='.repeat(60));
    console.log(`Total mappings: ${formatNumber(mappings.length)}`);
    console.log(`Updated:        ${formatNumber(updated)}`);
    console.log(`Not found:      ${formatNumber(notFound)}`);
    console.log(`Errors:         ${formatNumber(errors)}`);
    console.log('='.repeat(60));

    if (updated === mappings.length) {
      console.log('\n✅ All photo media IDs updated successfully!');
    } else if (errors > 0) {
      console.log('\n⚠ Some updates failed. Review errors above.');
    } else {
      console.log('\n⚠ Some photos were not found. This may be expected if records were filtered.');
    }
  } finally {
    await pool.end();
  }
}

/**
 * Generate template mapping file from current database
 *
 * This creates a template mapping file that you can fill in with
 * PayloadCMS media IDs after uploading images.
 */
async function generateMappingTemplate(outputPath: string): Promise<void> {
  console.log('\n📋 Generating Mapping Template...\n');

  const config = getConfig();
  const pool = new pg.Pool({
    host: config.target.host,
    port: config.target.port,
    user: config.target.user,
    password: config.target.password,
    database: config.target.database,
  });

  try {
    const result = await pool.query(`
      SELECT
        -payload_media_id as old_photo_id,
        dog_name,
        description
      FROM dog_photos
      WHERE payload_media_id < 0
      ORDER BY -payload_media_id
    `);

    const template = result.rows.map((row) => ({
      oldPhotoId: row.old_photo_id,
      payloadMediaId: 0, // Fill this in after PayloadCMS upload
      fileName: '', // Fill this in with the uploaded file name
      dogName: row.dog_name,
      description: row.description,
    }));

    await fs.writeFile(outputPath, JSON.stringify(template, null, 2));

    console.log(`✅ Generated template with ${formatNumber(template.length)} photos`);
    console.log(`   Saved to: ${outputPath}\n`);
    console.log('Fill in the payloadMediaId and fileName fields after uploading to PayloadCMS.');
  } finally {
    await pool.end();
  }
}

/**
 * Main function
 */
async function main(): Promise<void> {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    console.log(`
Photo Media ID Updater

Usage:
  # Update media IDs from mapping file
  pnpm tsx scripts/migration/update-photo-media-ids.ts <mapping-file> [--dry-run]

  # Generate template mapping file
  pnpm tsx scripts/migration/update-photo-media-ids.ts --generate-template <output-file>

Options:
  --dry-run              Test without updating database
  --generate-template    Generate template mapping file
  --help, -h             Show this help

Examples:
  # Generate template
  pnpm tsx scripts/migration/update-photo-media-ids.ts --generate-template mapping-template.json

  # Update media IDs (dry run first)
  pnpm tsx scripts/migration/update-photo-media-ids.ts photo-mappings.json --dry-run

  # Update media IDs (for real)
  pnpm tsx scripts/migration/update-photo-media-ids.ts photo-mappings.json
`);
    return;
  }

  // Generate template
  if (args.includes('--generate-template')) {
    const outputIndex = args.indexOf('--generate-template') + 1;
    const outputPath = args[outputIndex] || './photo-mapping-template.json';
    await generateMappingTemplate(outputPath);
    return;
  }

  // Update media IDs
  const mappingFile = args[0];
  const dryRun = args.includes('--dry-run');

  try {
    await updatePhotoMediaIds(mappingFile, dryRun);
  } catch (error) {
    console.error('\n❌ Update failed:', error);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
