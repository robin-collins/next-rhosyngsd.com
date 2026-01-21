/**
 * Checkpoint Management for Resumable Migrations
 *
 * Provides functions to save, load, and clear migration checkpoints
 * to enable resuming migrations after interruption.
 */

import fs from "fs/promises";
import path from "path";

export interface CheckpointData {
  migration: string;
  lastBatchIndex: number;
  lastId: number;
  timestamp: string;
  totalProcessed: number;
  totalMigrated: number;
  totalSkipped: number;
  totalErrors: number;
}

export interface CheckpointConfig {
  checkpointPath: string;
}

/**
 * Save migration checkpoint to disk
 */
export async function saveCheckpoint(
  data: CheckpointData,
  config: CheckpointConfig,
): Promise<void> {
  try {
    const dir = path.dirname(config.checkpointPath);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(
      config.checkpointPath,
      JSON.stringify(data, null, 2),
      "utf-8",
    );
  } catch (error) {
    console.error("Failed to save checkpoint:", error);
    throw error;
  }
}

/**
 * Load migration checkpoint from disk
 * Returns null if checkpoint doesn't exist or is invalid
 */
export async function loadCheckpoint(
  migrationName: string,
  config: CheckpointConfig,
): Promise<CheckpointData | null> {
  try {
    const content = await fs.readFile(config.checkpointPath, "utf-8");
    const data: CheckpointData = JSON.parse(content);

    // Validate checkpoint is for the correct migration
    if (data.migration !== migrationName) {
      console.warn(
        `Checkpoint is for different migration: ${data.migration} (expected ${migrationName})`,
      );
      return null;
    }

    return data;
  } catch (error: unknown) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      // File doesn't exist - fresh start
      return null;
    }
    console.error("Failed to load checkpoint:", error);
    return null;
  }
}

/**
 * Clear migration checkpoint from disk
 */
export async function clearCheckpoint(config: CheckpointConfig): Promise<void> {
  try {
    await fs.unlink(config.checkpointPath);
  } catch (error: unknown) {
    if (
      !(error instanceof Error && "code" in error && error.code === "ENOENT")
    ) {
      console.error("Failed to clear checkpoint:", error);
    }
  }
}

/**
 * Check if checkpoint exists
 */
export async function checkpointExists(
  config: CheckpointConfig,
): Promise<boolean> {
  try {
    await fs.access(config.checkpointPath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Format checkpoint info for display
 */
export function formatCheckpointInfo(checkpoint: CheckpointData): string {
  const date = new Date(checkpoint.timestamp);
  return `
  Migration: ${checkpoint.migration}
  Last Batch: ${checkpoint.lastBatchIndex}
  Last ID: ${checkpoint.lastId}
  Processed: ${checkpoint.totalProcessed}
  Migrated: ${checkpoint.totalMigrated}
  Skipped: ${checkpoint.totalSkipped}
  Errors: ${checkpoint.totalErrors}
  Saved: ${date.toLocaleString()}
  `;
}
