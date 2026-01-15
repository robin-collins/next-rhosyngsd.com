/**
 * Migration Configuration
 *
 * Database connection settings and migration options
 */

export interface MigrationConfig {
  source: {
    host: string;
    port: number;
    user: string;
    password: string;
    database: string;
  };
  target: {
    host: string;
    port: number;
    user: string;
    password: string;
    database: string;
  };
  options: {
    dryRun: boolean;
    verbose: boolean;
    batchSize: number;
    continueOnError: boolean;
    checkpointPath: string;
    resumeFromCheckpoint: boolean;
  };
}

/**
 * Get migration configuration from environment variables or defaults
 */
export function getConfig(): MigrationConfig {
  return {
    source: {
      host: process.env.MARIADB_HOST || "localhost",
      port: parseInt(process.env.MARIADB_PORT || "3306"),
      user: process.env.MARIADB_USER || "root",
      password: process.env.MARIADB_PASSWORD || "",
      database: process.env.MARIADB_DATABASE || "rhosyngs_dogdb",
    },
    target: {
      host: process.env.POSTGRES_HOST || "localhost",
      port: parseInt(process.env.POSTGRES_PORT || "5432"),
      user: process.env.POSTGRES_USER || "postgres",
      password: process.env.POSTGRES_PASSWORD || "",
      database: process.env.POSTGRES_DB || "rhosyngsd",
    },
    options: {
      dryRun: process.env.DRY_RUN === "true",
      verbose: process.env.VERBOSE === "true",
      batchSize: parseInt(process.env.BATCH_SIZE || "500"),
      continueOnError: process.env.CONTINUE_ON_ERROR === "true",
      checkpointPath:
        process.env.CHECKPOINT_PATH || "./scripts/migration/checkpoint.json",
      resumeFromCheckpoint: process.env.RESUME_FROM_CHECKPOINT !== "false", // Default to true
    },
  };
}

/**
 * Migration statistics
 */
export interface MigrationStats {
  total: number;
  migrated: number;
  skipped: number;
  errors: number;
  startTime: Date;
  endTime?: Date;
}

/**
 * Create a new migration stats object
 */
export function createStats(): MigrationStats {
  return {
    total: 0,
    migrated: 0,
    skipped: 0,
    errors: 0,
    startTime: new Date(),
  };
}

/**
 * Format duration in human-readable format
 */
export function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  }
  return `${seconds}s`;
}

/**
 * Print migration summary
 */
export function printStats(stats: MigrationStats, label: string): void {
  stats.endTime = new Date();
  const duration = stats.endTime.getTime() - stats.startTime.getTime();

  console.log(`\n${"=".repeat(60)}`);
  console.log(`${label} Summary`);
  console.log("=".repeat(60));
  console.log(`Total:     ${stats.total}`);
  console.log(
    `Migrated:  ${stats.migrated} (${Math.round((stats.migrated / stats.total) * 100)}%)`,
  );
  console.log(`Skipped:   ${stats.skipped}`);
  console.log(`Errors:    ${stats.errors}`);
  console.log(`Duration:  ${formatDuration(duration)}`);
  console.log("=".repeat(60));
}
