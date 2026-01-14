#!/usr/bin/env node
/**
 * Data Migration Orchestrator
 *
 * Main script to orchestrate the migration from MariaDB to PostgreSQL.
 *
 * Usage:
 *   pnpm tsx scripts/migration/index.ts [options]
 *
 * Options:
 *   --dry-run              Run without writing to target database
 *   --verbose              Show detailed progress
 *   --dogs                 Migrate dogs only
 *   --photos               Migrate photos only
 *   --content              Migrate content only
 *   --validate             Run validation only
 *   --all                  Migrate all (default)
 *   --batch-size=N         Number of records per batch (default: 500)
 *   --continue-on-error    Continue on errors instead of stopping
 *
 * Environment Variables:
 *   SOURCE_DB_HOST         Source MariaDB host (default: localhost)
 *   SOURCE_DB_PORT         Source MariaDB port (default: 3306)
 *   SOURCE_DB_USER         Source MariaDB user (default: root)
 *   SOURCE_DB_PASSWORD     Source MariaDB password
 *   SOURCE_DB_NAME         Source MariaDB database (default: rhosyngs_dogdb)
 *
 *   TARGET_DB_HOST         Target PostgreSQL host (default: localhost)
 *   TARGET_DB_PORT         Target PostgreSQL port (default: 5432)
 *   TARGET_DB_USER         Target PostgreSQL user (default: postgres)
 *   TARGET_DB_PASSWORD     Target PostgreSQL password
 *   TARGET_DB_NAME         Target PostgreSQL database (default: rhosyngsd)
 *
 * Examples:
 *   # Dry run to test configuration
 *   pnpm tsx scripts/migration/index.ts --dry-run
 *
 *   # Migrate dogs only
 *   pnpm tsx scripts/migration/index.ts --dogs
 *
 *   # Full migration with verbose output
 *   pnpm tsx scripts/migration/index.ts --all --verbose
 *
 *   # Validate migration
 *   pnpm tsx scripts/migration/index.ts --validate
 */

import { getConfig } from './config';
import { migrateDogs } from './migrate-dogs';
import { migratePhotos, exportPhotoFileMapping } from './migrate-photos';
import { migrateContent } from './migrate-content';
import { validateMigration } from './validate';

interface CliOptions {
  dryRun: boolean;
  verbose: boolean;
  dogs: boolean;
  photos: boolean;
  content: boolean;
  validate: boolean;
  all: boolean;
  batchSize: number;
  continueOnError: boolean;
}

/**
 * Parse command line arguments
 */
function parseArgs(): CliOptions {
  const args = process.argv.slice(2);

  const options: CliOptions = {
    dryRun: false,
    verbose: false,
    dogs: false,
    photos: false,
    content: false,
    validate: false,
    all: false,
    batchSize: 500,
    continueOnError: false,
  };

  for (const arg of args) {
    if (arg === '--dry-run') options.dryRun = true;
    else if (arg === '--verbose') options.verbose = true;
    else if (arg === '--dogs') options.dogs = true;
    else if (arg === '--photos') options.photos = true;
    else if (arg === '--content') options.content = true;
    else if (arg === '--validate') options.validate = true;
    else if (arg === '--all') options.all = true;
    else if (arg === '--continue-on-error') options.continueOnError = true;
    else if (arg.startsWith('--batch-size=')) {
      options.batchSize = parseInt(arg.split('=')[1]);
    } else if (arg === '--help' || arg === '-h') {
      printHelp();
      process.exit(0);
    } else {
      console.error(`Unknown option: ${arg}`);
      console.error('Use --help for usage information');
      process.exit(1);
    }
  }

  // Default to --all if no specific migration specified
  if (!options.dogs && !options.photos && !options.content && !options.validate) {
    options.all = true;
  }

  return options;
}

/**
 * Print help message
 */
function printHelp(): void {
  console.log(`
Data Migration Tool - MariaDB to PostgreSQL

Usage:
  pnpm tsx scripts/migration/index.ts [options]

Options:
  --dry-run              Run without writing to target database
  --verbose              Show detailed progress
  --dogs                 Migrate dogs only
  --photos               Migrate photos only
  --content              Migrate content only
  --validate             Run validation only
  --all                  Migrate all (default)
  --batch-size=N         Number of records per batch (default: 500)
  --continue-on-error    Continue on errors instead of stopping
  --help, -h             Show this help message

Environment Variables:
  SOURCE_DB_HOST         Source MariaDB host (default: localhost)
  SOURCE_DB_PORT         Source MariaDB port (default: 3306)
  SOURCE_DB_USER         Source MariaDB user (default: root)
  SOURCE_DB_PASSWORD     Source MariaDB password
  SOURCE_DB_NAME         Source MariaDB database (default: rhosyngs_dogdb)

  TARGET_DB_HOST         Target PostgreSQL host (default: localhost)
  TARGET_DB_PORT         Target PostgreSQL port (default: 5432)
  TARGET_DB_USER         Target PostgreSQL user (default: postgres)
  TARGET_DB_PASSWORD     Target PostgreSQL password
  TARGET_DB_NAME         Target PostgreSQL database (default: rhosyngsd)

Examples:
  # Dry run to test configuration
  pnpm tsx scripts/migration/index.ts --dry-run

  # Migrate dogs only
  pnpm tsx scripts/migration/index.ts --dogs

  # Full migration with verbose output
  pnpm tsx scripts/migration/index.ts --all --verbose

  # Validate migration
  pnpm tsx scripts/migration/index.ts --validate
`);
}

/**
 * Print configuration summary
 */
function printConfig(config: ReturnType<typeof getConfig>, options: CliOptions): void {
  console.log('='.repeat(60));
  console.log('Migration Configuration');
  console.log('='.repeat(60));
  console.log(`Source DB:    ${config.source.user}@${config.source.host}:${config.source.port}/${config.source.database}`);
  console.log(`Target DB:    ${config.target.user}@${config.target.host}:${config.target.port}/${config.target.database}`);
  console.log(`Dry Run:      ${options.dryRun ? 'YES' : 'NO'}`);
  console.log(`Verbose:      ${options.verbose ? 'YES' : 'NO'}`);
  console.log(`Batch Size:   ${options.batchSize}`);
  console.log(`Continue on Error: ${options.continueOnError ? 'YES' : 'NO'}`);
  console.log('='.repeat(60));
  console.log();
}

/**
 * Main migration orchestrator
 */
async function main(): Promise<void> {
  const options = parseArgs();
  const config = getConfig();

  // Override config with CLI options
  config.options.dryRun = options.dryRun;
  config.options.verbose = options.verbose;
  config.options.batchSize = options.batchSize;
  config.options.continueOnError = options.continueOnError;

  // Set environment variables for child processes
  if (options.dryRun) process.env.DRY_RUN = 'true';
  if (options.verbose) process.env.VERBOSE = 'true';

  console.log('\n🚀 Rhosyn GSD Data Migration Tool\n');

  printConfig(config, options);

  const startTime = Date.now();

  try {
    // Validation only
    if (options.validate) {
      const passed = await validateMigration(config);
      process.exit(passed ? 0 : 1);
    }

    // Run migrations based on options
    if (options.all || options.dogs) {
      await migrateDogs(config);
    }

    if (options.all || options.photos) {
      await migratePhotos(config);

      // Export photo file mapping for upload process
      const mappingPath = './migration-output/photo-file-mapping.json';
      await exportPhotoFileMapping(config, mappingPath);
    }

    if (options.all || options.content) {
      await migrateContent(config, './migration-output');
    }

    const duration = Date.now() - startTime;
    const minutes = Math.floor(duration / 60000);
    const seconds = Math.floor((duration % 60000) / 1000);

    console.log('\n' + '='.repeat(60));
    console.log('✅ Migration Complete!');
    console.log('='.repeat(60));
    console.log(`Total time: ${minutes}m ${seconds}s`);
    console.log('='.repeat(60));

    if (!options.validate && !options.dryRun) {
      console.log('\n💡 Next Steps:');
      console.log('  1. Run validation: pnpm tsx scripts/migration/index.ts --validate');
      console.log('  2. Upload photos to PayloadCMS using the photo-file-mapping.json');
      console.log('  3. Import content JSON files into PayloadCMS');
      console.log('  4. Test the application thoroughly');
      console.log('  5. Update DNS to point to new server\n');
    }
  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    process.exit(1);
  }
}

// Run the migration
main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
