import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { cache, pedigreeKey, CACHE_TTL } from "@/lib/cache";
import {
  PedigreeResponseSchema,
  type PedigreeResponse,
} from "@/lib/schemas/dog";

/**
 * SQL row result from pedigree query
 */
interface PedigreeRow {
  gen: number;
  path: string;
  id: number;
  name: string;
  sex: string | null;
  date_of_birth: string | null;
  registration_number: string | null;
  titles: string | null;
  obedience: string | null;
  grade: string | null;
  classification: string | null;
  certifications: string | null;
  hip_score: string | null;
  elbow_score: string | null;
  hneg: boolean | null;
  sire: string | null;
  dam: string | null;
  primary_photo_id: number | null;
  is_common_ancestor: boolean;
  occurrence_count: number | null;
  appears_in_generations: string | null;
  linebreeding_summary: string | null;
}

/**
 * GET /api/pedigree/[slug]
 * Fetch 5-generation pedigree with linebreeding analysis
 * Uses recursive CTE from reference/pedigree-with-lb.sql
 *
 * Note: This query works with both:
 * - Legacy PostgreSQL public.dogs table (current)
 * - PayloadCMS payload.dogs collection (after migration)
 *
 * The query uses name-based JOINs for sire/dam, which works with
 * text fields in both schemas. After migration, update table
 * references from 'dogs' to 'payload.dogs'.
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;

    // Convert slug to dog name (replace hyphens with spaces)
    const dogName = slug.replace(/-/g, " ");

    // Try to get from cache first
    const cacheKey = pedigreeKey(slug);
    const cached = await cache.get<PedigreeResponse>(cacheKey);

    if (cached) {
      return NextResponse.json(cached);
    }

    // Execute recursive CTE query for pedigree with linebreeding.
    //
    // NOTE 1: Postgres disallows LIMIT/ORDER BY directly in the anchor of a
    // WITH RECURSIVE CTE, so the base case is wrapped in a subquery.
    // NOTE 2: Postgres only permits ONE split between non-recursive and
    // recursive terms. The original query had two recursive UNIONs (sires +
    // dams), which makes PG treat the second branch as non-recursive and
    // fail with "recursive reference to query must not appear within its
    // non-recursive term". We collapse both parents into a single recursive
    // term via a LATERAL UNION that tags rows with 'S' or 'D' for path.
    const pedigreeQuery = `
      WITH RECURSIVE pedigree AS (
        -- BASE CASE: Target dog (generation 0)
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
            ''::TEXT AS path,
            0 AS gen,
            name AS ancestor_name,
            NULL::INTEGER AS primary_photo_id
          FROM dogs
          WHERE normalize_dog_name(name) = normalize_dog_name($1)
            AND activated = TRUE
          LIMIT 1
        ) target_dog

        UNION ALL

        -- RECURSIVE CASE: Walk sire + dam lines in a single UNION via LATERAL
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
          p.path || parent.parent_code AS path,
          p.gen + 1 AS gen,
          parent.name AS ancestor_name,
          NULL::INTEGER AS primary_photo_id
        FROM pedigree p
        JOIN LATERAL (
          SELECT
            s.id, s.name, s.sex, s.date_of_birth, s.sire, s.dam,
            s.registration_number, s.titles, s.obedience, s.grade,
            s.hip_score, s.elbow_score, s.classification, s.certifications,
            s.hneg,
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
            d.hneg,
            'D'::TEXT AS parent_code
          FROM dogs d
          WHERE p.dam IS NOT NULL
            AND p.dam != ''
            AND normalize_dog_name(d.name) = normalize_dog_name(p.dam)
            AND d.activated = TRUE
        ) parent ON TRUE
        WHERE p.gen < 5
      ),

      -- Identify common ancestors (appearing on BOTH sire and dam sides).
      -- lb_gens is the canonical "sire_gens-dam_gens" notation, e.g.
      -- "3-3" for Vegas du Haut Mansard or "3,5-5" for Karma v Ochsentor.
      common_ancestors AS (
        SELECT
          ancestor_name AS name,
          normalize_dog_name(ancestor_name) AS name_normalized,
          COUNT(*) AS occurrence_count,
          (
            COALESCE(STRING_AGG(DISTINCT gen::TEXT, ',' ORDER BY gen::TEXT)
              FILTER (WHERE LEFT(path, 1) = 'S'), '')
            || '-'
            || COALESCE(STRING_AGG(DISTINCT gen::TEXT, ',' ORDER BY gen::TEXT)
              FILTER (WHERE LEFT(path, 1) = 'D'), '')
          ) AS lb_gens,
          MIN(gen) AS min_gen,
          ARRAY_AGG(path ORDER BY path) AS paths,
          SUM(POWER(0.5, gen + 1)) AS coi_contribution
        FROM pedigree
        WHERE gen > 0
        GROUP BY ancestor_name, normalize_dog_name(ancestor_name)
        HAVING bool_or(LEFT(path, 1) = 'S') AND bool_or(LEFT(path, 1) = 'D')
      ),

      -- Canonical linebreeding summary: "Name S-D, Name S-D, ..."
      linebreeding_summary AS (
        SELECT
          CASE
            WHEN COUNT(*) = 0 THEN 'None detected'
            ELSE STRING_AGG(
              name || ' ' || lb_gens,
              ', '
              ORDER BY min_gen, occurrence_count DESC, name
            )
          END AS summary,
          COALESCE(SUM(coi_contribution), 0) AS total_coi
        FROM common_ancestors
      )

      -- Main query
      SELECT
        p.gen,
        p.path,
        p.id,
        p.name,
        p.sex,
        TO_CHAR(p.date_of_birth, 'YYYY-MM-DD') AS date_of_birth,
        p.registration_number,
        p.titles,
        p.obedience,
        p.grade,
        p.classification,
        p.certifications,
        p.hip_score,
        p.elbow_score,
        p.hneg,
        p.sire,
        p.dam,
        p.primary_photo_id,
        CASE
          WHEN ca.name IS NOT NULL THEN TRUE
          ELSE FALSE
        END AS is_common_ancestor,
        ca.occurrence_count,
        ca.lb_gens AS appears_in_generations,
        ls.summary AS linebreeding_summary
      FROM pedigree p
      LEFT JOIN common_ancestors ca ON normalize_dog_name(p.name) = ca.name_normalized
      CROSS JOIN linebreeding_summary ls
      WHERE p.gen <= 5
      ORDER BY p.gen, p.path;
    `;

    const rows = await query<PedigreeRow>(pedigreeQuery, [dogName]);

    if (rows.length === 0) {
      return NextResponse.json({ error: "Dog not found" }, { status: 404 });
    }

    // Extract target dog (gen 0)
    const targetRow = rows.find((r) => r.gen === 0);
    if (!targetRow) {
      return NextResponse.json(
        { error: "Invalid pedigree data" },
        { status: 500 },
      );
    }

    // Extract ancestors (gen 1-5)
    const ancestors = rows
      .filter((r) => r.gen > 0)
      .map((r) => ({
        id: r.id,
        name: r.name,
        sex: r.sex as "M" | "F" | null,
        date_of_birth: r.date_of_birth ? new Date(r.date_of_birth) : null,
        registration_number: r.registration_number,
        titles: r.titles,
        obedience: r.obedience,
        grade: r.grade,
        classification: r.classification,
        certifications: r.certifications,
        hip_score: r.hip_score,
        elbow_score: r.elbow_score,
        hneg: r.hneg ? String(r.hneg) : null,
        sire: r.sire,
        dam: r.dam,
        path: r.path,
        gen: r.gen,
        primary_photo_id: r.primary_photo_id,
      }));

    // Extract linebreeding information
    const linebreeding = rows
      .filter((r) => r.is_common_ancestor && r.gen > 0)
      .reduce(
        (acc: Array<{ name: string; lb_gens: string; min_gen: number }>, r) => {
          // Only add each unique ancestor once
          if (!acc.find((a) => a.name === r.name)) {
            acc.push({
              name: r.name,
              lb_gens: r.appears_in_generations || "",
              min_gen: r.gen,
            });
          }
          return acc;
        },
        [],
      );

    const response: PedigreeResponse = {
      target: {
        id: targetRow.id,
        name: targetRow.name,
        sex: targetRow.sex as "M" | "F" | null,
        date_of_birth: targetRow.date_of_birth
          ? new Date(targetRow.date_of_birth)
          : null,
        registration_number: targetRow.registration_number,
        titles: targetRow.titles,
        obedience: targetRow.obedience,
        grade: targetRow.grade,
        classification: targetRow.classification,
        certifications: targetRow.certifications,
        hip_score: targetRow.hip_score,
        elbow_score: targetRow.elbow_score,
        hneg: targetRow.hneg ? String(targetRow.hneg) : null,
        sire: targetRow.sire,
        dam: targetRow.dam,
        path: targetRow.path,
        gen: targetRow.gen,
        primary_photo_id: targetRow.primary_photo_id,
      },
      ancestors,
      linebreeding,
      linebreeding_summary: targetRow.linebreeding_summary || "None detected",
    };

    // Validate response with Zod schema
    const validated = PedigreeResponseSchema.parse(response);

    // Cache for 24 hours
    await cache.set(cacheKey, validated, CACHE_TTL.LONG);

    return NextResponse.json(validated);
  } catch (error) {
    console.error("[API] Error fetching pedigree:", error);
    return NextResponse.json(
      { error: "Failed to fetch pedigree data" },
      { status: 500 },
    );
  }
}
