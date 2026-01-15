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
 *   --resume               Force resume from checkpoint (explicit)
 *   --fresh                Force fresh start, ignore checkpoint
 *
 * Environment Variables:
 *   MARIADB_HOST           Source MariaDB host (default: localhost)
 *   MARIADB_PORT           Source MariaDB port (default: 3306)
 *   MARIADB_USER           Source MariaDB user (default: root)
 *   MARIADB_PASSWORD       Source MariaDB password
 *   MARIADB_DATABASE       Source MariaDB database (default: rhosyngs_dogdb)
 *
 *   POSTGRES_HOST          Target PostgreSQL host (default: localhost)
 *   POSTGRES_PORT          Target PostgreSQL port (default: 5432)
 *   POSTGRES_USER          Target PostgreSQL user (default: postgres)
 *   POSTGRES_PASSWORD      Target PostgreSQL password
 *   POSTGRES_DB            Target PostgreSQL database (default: rhosyngsd)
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
 *   # Resume from checkpoint after interruption
 *   pnpm tsx scripts/migration/index.ts --resume
 *
 *   # Start fresh, ignoring any checkpoint
 *   pnpm tsx scripts/migration/index.ts --fresh
 *
 *   # Validate migration
 *   pnpm tsx scripts/migration/index.ts --validate
 */

import { getConfig } from "./config";
import { migrateDogs } from "./migrate-dogs";
import { migratePhotos, exportPhotoFileMapping } from "./migrate-photos";
import { migrateContent } from "./migrate-content";
import { validateMigration } from "./validate";
import {
  loadCheckpoint,
  clearCheckpoint,
  formatCheckpointInfo,
} from "./checkpoint";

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
  resume: boolean;
  fresh: boolean;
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
    resume: false,
    fresh: false,
  };

  for (const arg of args) {
    if (arg === "--dry-run") options.dryRun = true;
    else if (arg === "--verbose") options.verbose = true;
    else if (arg === "--dogs") options.dogs = true;
    else if (arg === "--photos") options.photos = true;
    else if (arg === "--content") options.content = true;
    else if (arg === "--validate") options.validate = true;
    else if (arg === "--all") options.all = true;
    else if (arg === "--continue-on-error") options.continueOnError = true;
    else if (arg === "--resume") options.resume = true;
    else if (arg === "--fresh") options.fresh = true;
    else if (arg.startsWith("--batch-size=")) {
      options.batchSize = parseInt(arg.split("=")[1]);
    } else if (arg === "--help" || arg === "-h") {
      printHelp();
      process.exit(0);
    } else {
      console.error(`Unknown option: ${arg}`);
      console.error("Use --help for usage information");
      process.exit(1);
    }
  }

  // Validate resume and fresh are mutually exclusive
  if (options.resume && options.fresh) {
    console.error("Error: --resume and --fresh are mutually exclusive");
    process.exit(1);
  }

  // Default to --all if no specific migration specified
  if (
    !options.dogs &&
    !options.photos &&
    !options.content &&
    !options.validate
  ) {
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
  --resume               Force resume from checkpoint (explicit)
  --fresh                Force fresh start, ignore checkpoint
  --help, -h             Show this help message

Environment Variables:
  MARIADB_HOST           Source MariaDB host (default: localhost)
  MARIADB_PORT           Source MariaDB port (default: 3306)
  MARIADB_USER           Source MariaDB user (default: root)
  MARIADB_PASSWORD       Source MariaDB password
  MARIADB_DATABASE       Source MariaDB database (default: rhosyngs_dogdb)

  POSTGRES_HOST          Target PostgreSQL host (default: localhost)
  POSTGRES_PORT          Target PostgreSQL port (default: 5432)
  POSTGRES_USER          Target PostgreSQL user (default: postgres)
  POSTGRES_PASSWORD      Target PostgreSQL password
  POSTGRES_DB            Target PostgreSQL database (default: rhosyngsd)

Examples:
  # Dry run to test configuration
  pnpm tsx scripts/migration/index.ts --dry-run

  # Migrate dogs only
  pnpm tsx scripts/migration/index.ts --dogs

  # Full migration with verbose output
  pnpm tsx scripts/migration/index.ts --all --verbose

  # Resume from checkpoint after interruption
  pnpm tsx scripts/migration/index.ts --resume

  # Start fresh, ignoring any checkpoint
  pnpm tsx scripts/migration/index.ts --fresh

  # Validate migration
  pnpm tsx scripts/migration/index.ts --validate
`);
}

/**
 * Print configuration summary
 */
function printConfig(
  config: ReturnType<typeof getConfig>,
  options: CliOptions,
): void {
  console.log("=".repeat(60));
  console.log("Migration Configuration");
  console.log("=".repeat(60));
  console.log(
    `Source DB:    ${config.source.user}@${config.source.host}:${config.source.port}/${config.source.database}`,
  );
  console.log(
    `Target DB:    ${config.target.user}@${config.target.host}:${config.target.port}/${config.target.database}`,
  );
  console.log(`Dry Run:      ${options.dryRun ? "YES" : "NO"}`);
  console.log(`Verbose:      ${options.verbose ? "YES" : "NO"}`);
  console.log(`Batch Size:   ${options.batchSize}`);
  console.log(`Continue on Error: ${options.continueOnError ? "YES" : "NO"}`);
  console.log(
    `Resume Mode:  ${config.options.resumeFromCheckpoint ? "ENABLED" : "DISABLED"}`,
  );
  console.log(`Checkpoint:   ${config.options.checkpointPath}`);
  console.log("=".repeat(60));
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

  // Handle resume/fresh options
  if (options.fresh) {
    config.options.resumeFromCheckpoint = false;
    // Clear existing checkpoint
    await clearCheckpoint({ checkpointPath: config.options.checkpointPath });
    console.log("🗑️  Cleared existing checkpoint - starting fresh\n");
  } else if (options.resume) {
    config.options.resumeFromCheckpoint = true;
  }
  // Otherwise, use default (resume if checkpoint exists)

  // Set environment variables for child processes
  if (options.dryRun) process.env.DRY_RUN = "true";
  if (options.verbose) process.env.VERBOSE = "true";

  console.log("\n🚀 Rhosyn GSD Data Migration Tool\n");

  // Show checkpoint status if resumption is enabled
  if (config.options.resumeFromCheckpoint && !options.validate) {
    const checkpoint = await loadCheckpoint("dogs", {
      checkpointPath: config.options.checkpointPath,
    });
    if (checkpoint) {
      console.log("📍 Checkpoint Status:");
      console.log(formatCheckpointInfo(checkpoint));
    }
  }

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
      const mappingPath = "./migration-output/photo-file-mapping.json";
      await exportPhotoFileMapping(config, mappingPath);
    }

    if (options.all || options.content) {
      await migrateContent(config, "./migration-output");
    }

    const duration = Date.now() - startTime;
    const minutes = Math.floor(duration / 60000);
    const seconds = Math.floor((duration % 60000) / 1000);

    console.log("\n" + "=".repeat(60));
    console.log("✅ Migration Complete!");
    console.log("=".repeat(60));
    console.log(`Total time: ${minutes}m ${seconds}s`);
    console.log("=".repeat(60));

    if (!options.validate && !options.dryRun) {
      console.log("\n💡 Next Steps:");
      console.log(
        "  1. Run validation: pnpm tsx scripts/migration/index.ts --validate",
      );
      console.log(
        "  2. Verify photos in PayloadCMS admin: http://localhost:3000/admin/collections/dog-photos",
      );
      if (!process.env.LEGACY_PHOTOS_DIR) {
        console.log(
          "     (Upload photo files manually if not done during migration)",
        );
      }
      console.log("  3. Import content JSON files into PayloadCMS");
      console.log("  4. Test the application thoroughly");
      console.log("  5. Update DNS to point to new server\n");
    }
  } catch (error) {
    console.error("\n❌ Migration failed:", error);
    process.exit(1);
  }
}

// Run the migration
main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
