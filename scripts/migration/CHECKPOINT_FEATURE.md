# Checkpoint Feature for Resumable Migrations

This document describes the checkpoint support added to the migration scripts for safe, resumable migrations.

## Overview

The checkpoint feature allows migrations to be safely interrupted and resumed from the last successful batch. This is critical for large datasets (53,000+ records) where interruptions may occur due to network issues, system restarts, or other failures.

## Architecture

### Components

1. **checkpoint.ts** - Core checkpoint management module
2. **config.ts** - Configuration with checkpoint options
3. **migrate-dogs.ts** - Updated to use checkpoints
4. **index.ts** - CLI with resume/fresh flags

### Checkpoint Data Structure

```typescript
interface CheckpointData {
  migration: string; // Migration name (e.g., "dogs")
  lastBatchIndex: number; // Last successfully processed batch
  lastId: number; // Last processed record ID
  timestamp: string; // ISO timestamp of checkpoint
  totalProcessed: number; // Total records processed so far
  totalMigrated: number; // Total successfully migrated
  totalSkipped: number; // Total skipped records
  totalErrors: number; // Total errors encountered
}
```

## How It Works

### 1. Checkpoint Saving

- **After each batch**: Checkpoint is saved to disk
- **File location**: `scripts/migration/checkpoint.json` (configurable)
- **Format**: JSON with pretty printing for debugging
- **Frequency**: After every successful batch insert

### 2. Checkpoint Loading

- **On startup**: Migration checks for existing checkpoint
- **Validation**: Verifies checkpoint is for correct migration
- **Resume logic**: Skips batches already processed
- **Stats restoration**: Restores counters (migrated, skipped, errors)

### 3. Checkpoint Clearing

- **On completion**: Checkpoint is automatically cleared
- **On fresh start**: `--fresh` flag clears checkpoint
- **On error**: Checkpoint persists for resumption

## Usage

### Default Behavior (Automatic Resume)

By default, migrations will automatically resume from checkpoint if one exists:

```bash
pnpm tsx scripts/migration/index.ts --dogs
```

If interrupted, simply run the same command again to resume.

### Force Resume (Explicit)

Explicitly resume from checkpoint (useful for clarity):

```bash
pnpm tsx scripts/migration/index.ts --resume
```

### Force Fresh Start

Ignore and clear any existing checkpoint:

```bash
pnpm tsx scripts/migration/index.ts --fresh
```

### With Verbose Output

See checkpoint saves in real-time:

```bash
pnpm tsx scripts/migration/index.ts --dogs --verbose
```

## CLI Flags

| Flag       | Description                  | Behavior                                             |
| ---------- | ---------------------------- | ---------------------------------------------------- |
| `--resume` | Force resume from checkpoint | Errors if no checkpoint exists                       |
| `--fresh`  | Force fresh start            | Clears checkpoint, starts from beginning             |
| (none)     | Default behavior             | Resumes if checkpoint exists, otherwise starts fresh |

**Note**: `--resume` and `--fresh` are mutually exclusive.

## Environment Variables

```bash
# Enable/disable checkpoint feature (default: true)
RESUME_FROM_CHECKPOINT=true

# Checkpoint file path (default: ./scripts/migration/checkpoint.json)
CHECKPOINT_PATH=./scripts/migration/checkpoint.json
```

## Example Checkpoint File

```json
{
  "migration": "dogs",
  "lastBatchIndex": 42,
  "lastId": 21500,
  "timestamp": "2026-01-15T10:30:45.123Z",
  "totalProcessed": 21500,
  "totalMigrated": 21450,
  "totalSkipped": 50,
  "totalErrors": 0
}
```

## Workflow Examples

### Scenario 1: Normal Migration (No Interruption)

```bash
$ pnpm tsx scripts/migration/index.ts --dogs
📦 Starting Dogs Migration...
Found 53,000 dogs
[==============================] 53,000/53,000 dogs
✓ Migration complete - checkpoint cleared
```

### Scenario 2: Interrupted Migration

```bash
# Initial run - gets interrupted at batch 30
$ pnpm tsx scripts/migration/index.ts --dogs
📦 Starting Dogs Migration...
Found 53,000 dogs
[===============>              ] 15,000/53,000 dogs
^C  # User interrupts

# Resume later - automatically continues from batch 30
$ pnpm tsx scripts/migration/index.ts --dogs
📦 Starting Dogs Migration...
📍 Found existing checkpoint:
  Migration: dogs
  Last Batch: 29
  Last ID: 14999
  Processed: 15,000
  Migrated: 14,950
  Skipped: 50
  Errors: 0
  Saved: 1/15/2026, 10:30:45 AM

Resuming from batch 30...
[===============>              ] 15,000/53,000 dogs
[==============================] 53,000/53,000 dogs
✓ Migration complete - checkpoint cleared
```

### Scenario 3: Force Fresh Start

```bash
# Clear checkpoint and start over
$ pnpm tsx scripts/migration/index.ts --dogs --fresh
🗑️  Cleared existing checkpoint - starting fresh
📦 Starting Dogs Migration...
Found 53,000 dogs
[>                             ] 0/53,000 dogs
```

## Benefits

1. **Fault Tolerance**: Safe recovery from interruptions
2. **Time Efficiency**: No need to re-process completed batches
3. **Progress Tracking**: See exactly where migration stopped
4. **Debugging**: Checkpoint file provides migration state for troubleshooting
5. **Flexibility**: Choose automatic resume or fresh start as needed

## Implementation Details

### Batch Processing

```typescript
for (let i = 0; i < batches.length; i++) {
  // Skip already processed batches
  if (i < startBatchIndex) {
    processed += batches[i].length;
    continue;
  }

  // Process batch...

  // Save checkpoint
  await saveCheckpoint({
    migration: "dogs",
    lastBatchIndex: i,
    lastId: lastDogId,
    // ...
  });
}
```

### Idempotent Upserts

Migrations use `ON CONFLICT DO UPDATE` to ensure safe re-processing:

```sql
INSERT INTO dogs (name, ...)
VALUES ($1, $2, ...)
ON CONFLICT (name) DO UPDATE SET
  sex = EXCLUDED.sex,
  -- ...
```

This ensures that if a batch is partially processed, re-running it will not create duplicates.

## Future Enhancements

Potential improvements for the checkpoint system:

1. **Multiple Migration Types**: Extend to photos, content migrations
2. **Checkpoint Validation**: Verify schema version compatibility
3. **Checkpoint Compression**: For very large migrations
4. **Progress Estimation**: Calculate estimated time remaining
5. **Checkpoint History**: Keep last N checkpoints for rollback
6. **Batch Retry Logic**: Automatically retry failed batches

## Troubleshooting

### Checkpoint Won't Load

**Issue**: Checkpoint file exists but migration starts fresh

**Solution**: Check migration name matches. Run with `--verbose` to see why checkpoint was rejected.

### Checkpoint Corruption

**Issue**: Invalid JSON in checkpoint file

**Solution**: Delete checkpoint file and start fresh:

```bash
rm scripts/migration/checkpoint.json
pnpm tsx scripts/migration/index.ts --fresh
```

### Progress Appears Wrong

**Issue**: Progress bar shows incorrect position after resume

**Solution**: This is expected - processed count includes skipped batches. The migration is working correctly.

## Testing

### Manual Testing

1. Start migration with verbose output
2. Press Ctrl+C after a few batches
3. Verify checkpoint file exists and contains correct data
4. Resume migration
5. Verify it continues from correct batch
6. Verify final counts are correct

### Dry Run Testing

Test checkpoint logic without writing data:

```bash
pnpm tsx scripts/migration/index.ts --dogs --dry-run --verbose
```

## Security Considerations

- Checkpoint file should not contain sensitive data (it doesn't)
- File is excluded from git via `.gitignore`
- File permissions inherit from script execution context
- No user input is stored in checkpoint (only system-generated data)

## Performance Impact

- **Negligible**: JSON write is ~1ms per batch
- **Network**: No network calls for checkpoint operations
- **Disk**: Single file, typically < 1KB
- **Memory**: Checkpoint data structure is < 500 bytes

## Compatibility

- **Node.js**: 18+ (uses native `fs/promises`)
- **TypeScript**: 5+
- **Databases**: Agnostic (checkpoint is application-level)
- **Docker**: Works in containerized environments

## Related Files

- `scripts/migration/checkpoint.ts` - Core implementation
- `scripts/migration/config.ts` - Configuration
- `scripts/migration/migrate-dogs.ts` - Dogs migration with checkpoints
- `scripts/migration/index.ts` - CLI interface
- `scripts/migration/.env.example` - Environment configuration
- `.gitignore` - Excludes checkpoint file from git
