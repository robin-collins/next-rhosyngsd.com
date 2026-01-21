import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

interface LinebreedingResult {
  name: string;
  generations: string;
  occurrences: number;
  coi_contribution: number;
}

interface COIResponse {
  dogName?: string;
  sire?: string;
  dam?: string;
  coi_percentage: number;
  coi_classification: string;
  common_ancestors: LinebreedingResult[];
  summary: string;
}

/**
 * GET /api/linebreeding
 * Calculate linebreeding coefficient (COI) for a dog or potential mating
 *
 * Query params:
 * - name: Dog name (for existing dog COI)
 * - sire: Sire name (for potential mating calculation)
 * - dam: Dam name (for potential mating calculation)
 *
 * Returns COI percentage and common ancestors
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const dogName = searchParams.get("name");
    const sireName = searchParams.get("sire");
    const damName = searchParams.get("dam");

    // Validate parameters
    if (!dogName && (!sireName || !damName)) {
      return NextResponse.json(
        { error: "Provide either 'name' for existing dog, or both 'sire' and 'dam' for potential mating" },
        { status: 400 }
      );
    }

    let targetName: string;
    let response: COIResponse;

    if (dogName) {
      // Calculate COI for existing dog
      targetName = dogName;
      response = await calculateCOI(targetName);
      response.dogName = dogName;
    } else {
      // Calculate potential COI for mating
      // Create a virtual pedigree combining both parents
      response = await calculatePotentialCOI(sireName!, damName!);
      response.sire = sireName!;
      response.dam = damName!;
    }

    return NextResponse.json(response);
  } catch (error) {
    console.error("[API] Linebreeding calculation error:", error);
    return NextResponse.json(
      { error: "Failed to calculate linebreeding" },
      { status: 500 }
    );
  }
}

/**
 * Calculate COI for an existing dog
 */
async function calculateCOI(dogName: string): Promise<COIResponse> {
  const sql = `
    WITH RECURSIVE pedigree AS (
      SELECT
        id, name, sire, dam,
        ''::TEXT AS path,
        0 AS gen
      FROM dogs
      WHERE normalize_dog_name(name) = normalize_dog_name($1)
        AND activated = TRUE
      LIMIT 1

      UNION ALL

      SELECT
        s.id, s.name, s.sire, s.dam,
        p.path || 'S' AS path,
        p.gen + 1 AS gen
      FROM pedigree p
      INNER JOIN dogs s ON normalize_dog_name(p.sire) = normalize_dog_name(s.name)
      WHERE p.gen < 5 AND p.sire IS NOT NULL AND p.sire != '' AND s.activated = TRUE

      UNION ALL

      SELECT
        d.id, d.name, d.sire, d.dam,
        p.path || 'D' AS path,
        p.gen + 1 AS gen
      FROM pedigree p
      INNER JOIN dogs d ON normalize_dog_name(p.dam) = normalize_dog_name(d.name)
      WHERE p.gen < 5 AND p.dam IS NOT NULL AND p.dam != '' AND d.activated = TRUE
    ),
    common_ancestors AS (
      SELECT
        name,
        COUNT(*) AS occurrences,
        STRING_AGG(DISTINCT gen::TEXT, '-' ORDER BY gen::TEXT) AS generations,
        SUM(POWER(0.5, gen + 1)) AS coi_contribution
      FROM pedigree
      WHERE gen > 0
      GROUP BY name
      HAVING COUNT(*) > 1
    )
    SELECT
      name,
      generations,
      occurrences,
      coi_contribution
    FROM common_ancestors
    ORDER BY coi_contribution DESC;
  `;

  const results = await query<LinebreedingResult>(sql, [dogName]);
  const totalCOI = results.reduce((sum, r) => sum + Number(r.coi_contribution), 0);
  const coiPercentage = Math.round(totalCOI * 10000) / 100;

  return {
    coi_percentage: coiPercentage,
    coi_classification: classifyCOI(totalCOI),
    common_ancestors: results.map(r => ({
      ...r,
      coi_contribution: Math.round(Number(r.coi_contribution) * 10000) / 100,
    })),
    summary: results.length > 0
      ? results.map(r => `${r.name} (gen ${r.generations}, ${r.occurrences}x)`).join(", ")
      : "None detected",
  };
}

/**
 * Calculate potential COI for a mating (sire x dam)
 */
async function calculatePotentialCOI(sireName: string, damName: string): Promise<COIResponse> {
  // Get 5-generation pedigree for both sire and dam, then find common ancestors
  const sql = `
    WITH RECURSIVE sire_pedigree AS (
      SELECT name, sire, dam, ''::TEXT AS path, 0 AS gen
      FROM dogs
      WHERE normalize_dog_name(name) = normalize_dog_name($1) AND activated = TRUE
      LIMIT 1

      UNION ALL

      SELECT s.name, s.sire, s.dam, p.path || 'S', p.gen + 1
      FROM sire_pedigree p
      INNER JOIN dogs s ON normalize_dog_name(p.sire) = normalize_dog_name(s.name)
      WHERE p.gen < 5 AND p.sire IS NOT NULL AND p.sire != '' AND s.activated = TRUE

      UNION ALL

      SELECT d.name, d.sire, d.dam, p.path || 'D', p.gen + 1
      FROM sire_pedigree p
      INNER JOIN dogs d ON normalize_dog_name(p.dam) = normalize_dog_name(d.name)
      WHERE p.gen < 5 AND p.dam IS NOT NULL AND p.dam != '' AND d.activated = TRUE
    ),
    dam_pedigree AS (
      SELECT name, sire, dam, ''::TEXT AS path, 0 AS gen
      FROM dogs
      WHERE normalize_dog_name(name) = normalize_dog_name($2) AND activated = TRUE
      LIMIT 1

      UNION ALL

      SELECT s.name, s.sire, s.dam, p.path || 'S', p.gen + 1
      FROM dam_pedigree p
      INNER JOIN dogs s ON normalize_dog_name(p.sire) = normalize_dog_name(s.name)
      WHERE p.gen < 5 AND p.sire IS NOT NULL AND p.sire != '' AND s.activated = TRUE

      UNION ALL

      SELECT d.name, d.sire, d.dam, p.path || 'D', p.gen + 1
      FROM dam_pedigree p
      INNER JOIN dogs d ON normalize_dog_name(p.dam) = normalize_dog_name(d.name)
      WHERE p.gen < 5 AND p.dam IS NOT NULL AND p.dam != '' AND d.activated = TRUE
    ),
    combined AS (
      SELECT name, gen + 1 AS gen, 'S' || path AS path FROM sire_pedigree WHERE gen > 0
      UNION ALL
      SELECT name, gen + 1 AS gen, 'D' || path AS path FROM dam_pedigree WHERE gen > 0
    ),
    common_ancestors AS (
      SELECT
        name,
        COUNT(*) AS occurrences,
        STRING_AGG(DISTINCT gen::TEXT, '-' ORDER BY gen::TEXT) AS generations,
        SUM(POWER(0.5, gen + 1)) AS coi_contribution
      FROM combined
      GROUP BY name
      HAVING COUNT(*) > 1
    )
    SELECT name, generations, occurrences, coi_contribution
    FROM common_ancestors
    ORDER BY coi_contribution DESC;
  `;

  const results = await query<LinebreedingResult>(sql, [sireName, damName]);
  const totalCOI = results.reduce((sum, r) => sum + Number(r.coi_contribution), 0);
  const coiPercentage = Math.round(totalCOI * 10000) / 100;

  return {
    coi_percentage: coiPercentage,
    coi_classification: classifyCOI(totalCOI),
    common_ancestors: results.map(r => ({
      ...r,
      coi_contribution: Math.round(Number(r.coi_contribution) * 10000) / 100,
    })),
    summary: results.length > 0
      ? `Potential mating would produce ${coiPercentage}% COI: ${results.map(r => `${r.name} (gen ${r.generations})`).join(", ")}`
      : "No common ancestors detected in 5 generations",
  };
}

/**
 * Classify COI level
 */
function classifyCOI(coi: number): string {
  if (coi === 0) return "No inbreeding detected";
  if (coi < 0.0625) return "Low (<6.25%)";
  if (coi < 0.125) return "Moderate (6.25-12.5%)";
  if (coi < 0.25) return "High (12.5-25%)";
  return "Very high (>25%)";
}
