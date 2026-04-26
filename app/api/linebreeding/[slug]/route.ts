/**
 * Linebreeding Analysis API Endpoint
 *
 * GET /api/linebreeding/[slug]
 * Returns linebreeding analysis for a dog including:
 * - Coefficient of Inbreeding (COI)
 * - Common ancestors
 * - Generation paths
 * - Risk classification
 *
 * Uses the recursive pedigree CTE from reference/pedigree-with-lb.sql
 */

import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import {
  LinebreedingAnalysisSchema,
  type LinebreedingAnalysis,
  type CommonAncestor,
  classifyCOI,
  generateLinebreedingSummary,
} from "@/lib/linebreeding";
import { cache, CACHE_TTL, CACHE_KEYS } from "@/lib/cache";

/**
 * GET /api/linebreeding/[slug]
 * Returns linebreeding analysis for a dog by slug (normalized name)
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;

    if (!slug) {
      return NextResponse.json(
        { error: "Dog slug is required" },
        { status: 400 },
      );
    }

    // Check cache first
    const cacheKey = `${CACHE_KEYS.DOG_PEDIGREE}linebreeding:${slug}`;
    const cached = await cache.get<LinebreedingAnalysis>(cacheKey);

    if (cached) {
      return NextResponse.json(cached, {
        headers: {
          "Cache-Control":
            "public, s-maxage=86400, stale-while-revalidate=172800",
          "X-Cache": "HIT",
        },
      });
    }

    // Decode slug for database query
    const dogName = decodeURIComponent(slug);

    // Execute pedigree query with linebreeding analysis
    const result = await pool.query(
      `
      WITH RECURSIVE pedigree AS (
        -- Base case: Target dog (generation 0)
        -- Anchor is wrapped in a subquery because Postgres disallows
        -- LIMIT/ORDER BY directly in the anchor of a WITH RECURSIVE CTE.
        SELECT * FROM (
          SELECT
            id,
            name,
            sex,
            date_of_birth,
            sire,
            dam,
            registration_number,
            titles,
            obedience,
            grade,
            hip_score,
            elbow_score,
            classification,
            certifications,
            hneg,
            colour,
            ''::TEXT AS path,
            0 AS gen,
            name AS ancestor_name
          FROM dogs
          WHERE normalize_dog_name(name) = normalize_dog_name($1)
            AND activated = TRUE
          LIMIT 1
        ) target_dog

        UNION ALL

        -- Recursive: Walk sire + dam lines in a single UNION via LATERAL.
        -- Postgres only allows ONE split between non-recursive and
        -- recursive terms in a WITH RECURSIVE, so both parent lookups
        -- must live inside one LATERAL-joined subquery.
        SELECT
          parent.id,
          parent.name,
          parent.sex,
          parent.date_of_birth,
          parent.sire,
          parent.dam,
          parent.registration_number,
          parent.titles,
          parent.obedience,
          parent.grade,
          parent.hip_score,
          parent.elbow_score,
          parent.classification,
          parent.certifications,
          parent.hneg,
          parent.colour,
          p.path || parent.parent_code AS path,
          p.gen + 1 AS gen,
          parent.name AS ancestor_name
        FROM pedigree p
        JOIN LATERAL (
          SELECT
            s.id, s.name, s.sex, s.date_of_birth, s.sire, s.dam,
            s.registration_number, s.titles, s.obedience, s.grade,
            s.hip_score, s.elbow_score, s.classification, s.certifications,
            s.hneg, s.colour,
            'S'::TEXT AS parent_code
          FROM dogs s
          WHERE p.sire IS NOT NULL
            AND p.sire != ''
            AND normalize_dog_name(s.name) = normalize_dog_name(p.sire)
            AND s.activated = TRUE
          UNION ALL
          SELECT
            d.id, d.name, d.sex, d.date_of_birth, d.sire, d.dam,
            d.registration_number, d.titles, d.obedience, d.grade,
            d.hip_score, d.elbow_score, d.classification, d.certifications,
            d.hneg, d.colour,
            'D'::TEXT AS parent_code
          FROM dogs d
          WHERE p.dam IS NOT NULL
            AND p.dam != ''
            AND normalize_dog_name(d.name) = normalize_dog_name(p.dam)
            AND d.activated = TRUE
        ) parent ON TRUE
        WHERE p.gen < 5
      ),

      -- Common ancestors: Dogs appearing on BOTH the sire and dam sides of
      -- the pedigree. This is the canonical definition of linebreeding —
      -- an ancestor appearing only on one side doesn't reinforce traits.
      -- Output notation: "<sire_gens>-<dam_gens>" e.g. "3-3" or "3,5-5".
      common_ancestors AS (
        SELECT
          ancestor_name AS name,
          normalize_dog_name(ancestor_name) AS name_normalized,
          COUNT(*) AS occurrence_count,
          STRING_AGG(DISTINCT gen::TEXT, '-' ORDER BY gen::TEXT) AS generations,
          STRING_AGG(DISTINCT gen::TEXT, ',' ORDER BY gen::TEXT)
            FILTER (WHERE LEFT(path, 1) = 'S') AS sire_gens,
          STRING_AGG(DISTINCT gen::TEXT, ',' ORDER BY gen::TEXT)
            FILTER (WHERE LEFT(path, 1) = 'D') AS dam_gens,
          MIN(gen) AS first_gen,
          ARRAY_AGG(path ORDER BY path) AS paths,
          SUM(POWER(0.5, gen + 1)) AS coi_contribution
        FROM pedigree
        WHERE gen > 0
        GROUP BY ancestor_name, normalize_dog_name(ancestor_name)
        HAVING bool_or(LEFT(path, 1) = 'S') AND bool_or(LEFT(path, 1) = 'D')
      ),

      -- Canonical linebreeding summary — "Name S-D, Name S-D, ..."
      -- e.g. "Vegas du Haut Mansard 3-3, Karma v Ochsentor 3,5-5"
      linebreeding_summary AS (
        SELECT
          CASE
            WHEN COUNT(*) = 0 THEN 'None detected'
            ELSE STRING_AGG(
              name || ' ' || sire_gens || '-' || dam_gens,
              ', '
              ORDER BY first_gen, occurrence_count DESC, name
            )
          END AS summary,
          COALESCE(SUM(coi_contribution), 0) AS total_coi
        FROM common_ancestors
      )

      -- Final result: COI calculation and common ancestors
      SELECT
        ROUND((ls.total_coi * 100)::numeric, 2) AS coi_percentage,
        ls.summary,
        COALESCE(
          json_agg(
            json_build_object(
              'name', ca.name,
              'name_normalized', ca.name_normalized,
              'occurrence_count', ca.occurrence_count,
              'generations', ca.generations,
              'sire_gens', ca.sire_gens,
              'dam_gens', ca.dam_gens,
              'first_gen', ca.first_gen,
              'paths', ca.paths,
              'coi_contribution', ca.coi_contribution
            )
            ORDER BY ca.first_gen, ca.occurrence_count DESC, ca.name
          ) FILTER (WHERE ca.name IS NOT NULL),
          '[]'::json
        ) AS common_ancestors
      FROM linebreeding_summary ls
      LEFT JOIN common_ancestors ca ON true
      GROUP BY ls.total_coi, ls.summary;
      `,
      [dogName],
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: "Dog not found or has no pedigree data" },
        { status: 404 },
      );
    }

    const row = result.rows[0];

    // Parse and validate the response
    const coiPercentage = parseFloat(row.coi_percentage) || 0;
    const commonAncestors = (row.common_ancestors || []) as CommonAncestor[];

    const analysis: LinebreedingAnalysis = {
      coi_percentage: coiPercentage,
      coi_classification: classifyCOI(coiPercentage),
      common_ancestors: commonAncestors,
      summary:
        commonAncestors.length > 0
          ? row.summary
          : "No common ancestors detected",
    };

    // Validate the response
    const validated = LinebreedingAnalysisSchema.parse(analysis);

    // Generate enhanced summary
    const enhancedAnalysis = {
      ...validated,
      summary: generateLinebreedingSummary(validated),
    };

    // Cache for 24 hours (linebreeding data is computationally expensive)
    await cache.set(cacheKey, enhancedAnalysis, CACHE_TTL.LONG);

    return NextResponse.json(enhancedAnalysis, {
      headers: {
        "Cache-Control":
          "public, s-maxage=86400, stale-while-revalidate=172800",
        "X-Cache": "MISS",
      },
    });
  } catch (error) {
    console.error("[API] Linebreeding analysis error:", error);

    if (error instanceof Error) {
      return NextResponse.json(
        { error: "Failed to analyze linebreeding", details: error.message },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
