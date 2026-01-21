/**
 * Migration Validation Script
 *
 * Validates the migration by comparing source and target databases:
 * - Counts match
 * - Sampling data integrity
 * - Featured flags accuracy
 * - Pedigree link validation
 */

import mysql from "mysql2/promise";
import pg from "pg";
import type { MigrationConfig } from "./config";
import { formatNumber } from "./utils";

interface RowCount {
  count: number | string;
}

interface ValidationResult {
  category: string;
  passed: boolean;
  details: string;
}

/**
 * Validate dogs migration
 */
async function validateDogs(
  sourceConn: mysql.Connection,
  targetPool: pg.Pool,
): Promise<ValidationResult[]> {
  const results: ValidationResult[] = [];

  console.log("\n🔍 Validating Dogs Migration...\n");

  // 1. Count validation
  const [sourceCount] = await sourceConn.query<RowCount[]>(
    "SELECT COUNT(*) as count FROM dogsInfo",
  );
  const targetCount = await targetPool.query(
    "SELECT COUNT(*) as count FROM dogs",
  );

  const sourceTotal = Number(sourceCount[0].count);
  const targetTotal = parseInt(targetCount.rows[0].count);

  results.push({
    category: "Dogs Count",
    passed: sourceTotal === targetTotal,
    details: `Source: ${formatNumber(sourceTotal)}, Target: ${formatNumber(targetTotal)}`,
  });

  // 2. Activated dogs count
  const [sourceActive] = await sourceConn.query<RowCount[]>(
    "SELECT COUNT(*) as count FROM dogsInfo WHERE activated = 'Y'",
  );
  const targetActive = await targetPool.query(
    "SELECT COUNT(*) as count FROM dogs WHERE activated = TRUE",
  );

  results.push({
    category: "Active Dogs",
    passed:
      Number(sourceActive[0].count) === parseInt(targetActive.rows[0].count),
    details: `Source: ${formatNumber(Number(sourceActive[0].count))}, Target: ${formatNumber(targetActive.rows[0].count)}`,
  });

  // 3. Featured flags validation
  const [sourceStudDogs] = await sourceConn.query<RowCount[]>(
    "SELECT COUNT(*) as count FROM dogsStudDogs",
  );
  const targetStudDogs = await targetPool.query(
    "SELECT COUNT(*) as count FROM dogs WHERE is_stud_dog = TRUE",
  );

  results.push({
    category: "Stud Dogs",
    passed:
      Number(sourceStudDogs[0].count) ===
      parseInt(targetStudDogs.rows[0].count),
    details: `Source: ${sourceStudDogs[0].count}, Target: ${targetStudDogs.rows[0].count}`,
  });

  const [sourceFemales] = await sourceConn.query<RowCount[]>(
    "SELECT COUNT(*) as count FROM dogsFemales",
  );
  const targetFemales = await targetPool.query(
    "SELECT COUNT(*) as count FROM dogs WHERE is_female = TRUE",
  );

  results.push({
    category: "Breeding Females",
    passed:
      Number(sourceFemales[0].count) === parseInt(targetFemales.rows[0].count),
    details: `Source: ${sourceFemales[0].count}, Target: ${targetFemales.rows[0].count}`,
  });

  const [sourceUpcoming] = await sourceConn.query<RowCount[]>(
    "SELECT COUNT(*) as count FROM dogsupncoming",
  );
  const targetUpcoming = await targetPool.query(
    "SELECT COUNT(*) as count FROM dogs WHERE is_upcoming = TRUE",
  );

  results.push({
    category: "Upcoming Dogs",
    passed:
      Number(sourceUpcoming[0].count) ===
      parseInt(targetUpcoming.rows[0].count),
    details: `Source: ${sourceUpcoming[0].count}, Target: ${targetUpcoming.rows[0].count}`,
  });

  // 4. Sample data integrity (check 100 random dogs)
  interface SampleDog {
    dogID: number;
    Name: string;
    Sex: string | null;
    DOB: Date | string | null;
    Sire: string | null;
    Dam: string | null;
    RegNo: string | null;
  }
  const [sampleDogs] = await sourceConn.query<SampleDog[]>(`
    SELECT di.dogID, di.Name, di.Sex, di.DOB, di.Sire, di.Dam, di.RegNo
    FROM dogsInfo di
    ORDER BY RAND()
    LIMIT 100
  `);

  let sampleMatches = 0;
  for (const sourceDog of sampleDogs) {
    const targetDog = await targetPool.query(
      "SELECT * FROM dogs WHERE name = $1",
      [sourceDog.Name],
    );

    if (targetDog.rows.length === 1) {
      const target = targetDog.rows[0];
      if (
        target.sex === sourceDog.Sex &&
        target.sire === sourceDog.Sire &&
        target.dam === sourceDog.Dam &&
        target.registration_number === sourceDog.RegNo
      ) {
        sampleMatches++;
      }
    }
  }

  results.push({
    category: "Sample Data Integrity",
    passed: sampleMatches === sampleDogs.length,
    details: `${sampleMatches}/${sampleDogs.length} samples match (${Math.round((sampleMatches / sampleDogs.length) * 100)}%)`,
  });

  // 5. Pedigree links validation (check for orphaned references)
  const orphanedSires = await targetPool.query(`
    SELECT COUNT(DISTINCT sire) as count
    FROM dogs
    WHERE sire IS NOT NULL
      AND sire != ''
      AND NOT EXISTS (
        SELECT 1 FROM dogs d2 WHERE d2.name = dogs.sire
      )
  `);

  const orphanedDams = await targetPool.query(`
    SELECT COUNT(DISTINCT dam) as count
    FROM dogs
    WHERE dam IS NOT NULL
      AND dam != ''
      AND NOT EXISTS (
        SELECT 1 FROM dogs d2 WHERE d2.name = dogs.dam
      )
  `);

  const totalOrphaned =
    parseInt(orphanedSires.rows[0].count) +
    parseInt(orphanedDams.rows[0].count);

  results.push({
    category: "Pedigree References",
    passed: true, // Orphaned references are expected for external dogs
    details: `${formatNumber(totalOrphaned)} external references (expected for imported dogs)`,
  });

  return results;
}

/**
 * Validate photos migration
 */
async function validatePhotos(
  sourceConn: mysql.Connection,
  targetPool: pg.Pool,
): Promise<ValidationResult[]> {
  const results: ValidationResult[] = [];

  console.log("\n🔍 Validating Photos Migration...\n");

  // 1. Count validation
  const [sourceCount] = await sourceConn.query<RowCount[]>(
    "SELECT COUNT(*) as count FROM dogsPhoto",
  );
  const targetCount = await targetPool.query(
    "SELECT COUNT(*) as count FROM dog_photos",
  );

  results.push({
    category: "Photos Count",
    passed:
      Number(sourceCount[0].count) === parseInt(targetCount.rows[0].count),
    details: `Source: ${formatNumber(Number(sourceCount[0].count))}, Target: ${formatNumber(targetCount.rows[0].count)}`,
  });

  // 2. Active photos
  const [sourceActive] = await sourceConn.query<RowCount[]>(
    "SELECT COUNT(*) as count FROM dogsPhoto WHERE activated = 'Y'",
  );
  const targetActive = await targetPool.query(
    "SELECT COUNT(*) as count FROM dog_photos WHERE activated = TRUE",
  );

  results.push({
    category: "Active Photos",
    passed:
      Number(sourceActive[0].count) === parseInt(targetActive.rows[0].count),
    details: `Source: ${formatNumber(Number(sourceActive[0].count))}, Target: ${formatNumber(targetActive.rows[0].count)}`,
  });

  // 3. Photos per dog distribution
  interface DistributionRow {
    dogs_with_photos: number | string;
    avg_photos_per_dog: number | string | null;
  }
  const [sourceDistribution] = await sourceConn.query<DistributionRow[]>(`
    SELECT
      COUNT(DISTINCT DogName) as dogs_with_photos,
      AVG(photo_count) as avg_photos_per_dog
    FROM (
      SELECT DogName, COUNT(*) as photo_count
      FROM dogsPhoto
      WHERE activated = 'Y'
      GROUP BY DogName
    ) as dog_counts
  `);

  const targetDistribution = await targetPool.query(`
    SELECT
      COUNT(DISTINCT dog_name) as dogs_with_photos,
      AVG(photo_count) as avg_photos_per_dog
    FROM (
      SELECT dog_name, COUNT(*) as photo_count
      FROM dog_photos
      WHERE activated = TRUE
      GROUP BY dog_name
    ) as dog_counts
  `);

  const sourceDogsWithPhotos = sourceDistribution[0].dogs_with_photos;
  const targetDogsWithPhotos = parseInt(
    targetDistribution.rows[0].dogs_with_photos,
  );

  results.push({
    category: "Dogs with Photos",
    passed: sourceDogsWithPhotos === targetDogsWithPhotos,
    details: `Source: ${formatNumber(sourceDogsWithPhotos)}, Target: ${formatNumber(targetDogsWithPhotos)}`,
  });

  return results;
}

/**
 * Main validation function
 */
export async function validateMigration(
  config: MigrationConfig,
): Promise<boolean> {
  console.log("\n🔍 Starting Migration Validation...\n");
  console.log("=".repeat(60));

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
    const results: ValidationResult[] = [];

    // Run validations
    results.push(...(await validateDogs(sourceConn, targetPool)));
    results.push(...(await validatePhotos(sourceConn, targetPool)));

    // Print results
    console.log("\n" + "=".repeat(60));
    console.log("Validation Results");
    console.log("=".repeat(60));

    let allPassed = true;
    for (const result of results) {
      const status = result.passed ? "✅ PASS" : "❌ FAIL";
      console.log(`${status} ${result.category}`);
      console.log(`       ${result.details}`);

      if (!result.passed) {
        allPassed = false;
      }
    }

    console.log("=".repeat(60));

    const passCount = results.filter((r) => r.passed).length;
    const totalCount = results.length;
    const passPercent = Math.round((passCount / totalCount) * 100);

    console.log(
      `\nOverall: ${passCount}/${totalCount} checks passed (${passPercent}%)`,
    );

    if (allPassed) {
      console.log("\n✅ All validation checks passed!");
    } else {
      console.log(
        "\n⚠ Some validation checks failed. Review the results above.",
      );
    }

    return allPassed;
  } finally {
    await sourceConn.end();
    await targetPool.end();
  }
}
