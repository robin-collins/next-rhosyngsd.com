/**
 * PDF Pedigree Export API Endpoint
 *
 * GET /api/pedigree/[slug]/pdf
 * Generates and downloads a PDF pedigree certificate
 */

import { NextRequest, NextResponse } from "next/server";
import { renderToStream } from "@react-pdf/renderer";
import { query, pool } from "@/lib/db";
import { cache, pedigreeKey, CACHE_TTL } from "@/lib/cache";
import type { PedigreeResponse } from "@/lib/schemas/dog";
import type { LinebreedingAnalysis } from "@/lib/linebreeding";
import { PedigreePDF } from "@/lib/pdf/PedigreePDF";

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
 * GET /api/pedigree/[slug]/pdf
 * Generate and download PDF pedigree
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;
    const dogName = slug.replace(/-/g, " ");

    // Try to get pedigree from cache first
    const cacheKey = pedigreeKey(slug);
    let pedigreeData = await cache.get<PedigreeResponse>(cacheKey);

    // If not cached, fetch from database
    if (!pedigreeData) {
      const pedigreeQuery = `
        WITH RECURSIVE pedigree AS (
          SELECT
            id, name, sex, date_of_birth, sire, dam,
            registration_number, titles, obedience, grade,
            hip_score, elbow_score, classification, certifications, hneg,
            ''::TEXT AS path, 0 AS gen, name AS ancestor_name,
            NULL::INTEGER AS primary_photo_id
          FROM (
            SELECT * FROM dogs
            WHERE normalize_dog_name(name) = normalize_dog_name($1)
              AND activated = TRUE
            LIMIT 1
          ) AS base_dog

          UNION ALL

          SELECT
            combined.id, combined.name, combined.sex, combined.date_of_birth,
            combined.sire, combined.dam,
            combined.registration_number, combined.titles, combined.obedience, combined.grade,
            combined.hip_score, combined.elbow_score, combined.classification, combined.certifications, combined.hneg,
            combined.path, combined.gen, combined.ancestor_name, combined.primary_photo_id
          FROM pedigree p
          CROSS JOIN LATERAL (
            SELECT
              s.id, s.name, s.sex, s.date_of_birth, s.sire, s.dam,
              s.registration_number, s.titles, s.obedience, s.grade,
              s.hip_score, s.elbow_score, s.classification, s.certifications, s.hneg,
              p.path || 'S' AS path, p.gen + 1 AS gen, s.name AS ancestor_name,
              NULL::INTEGER AS primary_photo_id
            FROM dogs s
            WHERE normalize_dog_name(p.sire) = normalize_dog_name(s.name)
              AND p.sire IS NOT NULL AND p.sire != '' AND s.activated = TRUE
            UNION ALL
            SELECT
              d.id, d.name, d.sex, d.date_of_birth, d.sire, d.dam,
              d.registration_number, d.titles, d.obedience, d.grade,
              d.hip_score, d.elbow_score, d.classification, d.certifications, d.hneg,
              p.path || 'D' AS path, p.gen + 1 AS gen, d.name AS ancestor_name,
              NULL::INTEGER AS primary_photo_id
            FROM dogs d
            WHERE normalize_dog_name(p.dam) = normalize_dog_name(d.name)
              AND p.dam IS NOT NULL AND p.dam != '' AND d.activated = TRUE
          ) combined
          WHERE p.gen < 5
        ),
        common_ancestors AS (
          SELECT
            ancestor_name AS name,
            normalize_dog_name(ancestor_name) AS name_normalized,
            COUNT(*) AS occurrence_count,
            STRING_AGG(DISTINCT gen::TEXT, '-' ORDER BY gen::TEXT) AS lb_gens,
            MIN(gen) AS min_gen,
            ARRAY_AGG(path ORDER BY path) AS paths,
            SUM(POWER(0.5, gen + 1)) AS coi_contribution
          FROM pedigree
          WHERE gen > 0
          GROUP BY ancestor_name, normalize_dog_name(ancestor_name)
          HAVING COUNT(*) > 1
        ),
        linebreeding_summary AS (
          SELECT
            CASE
              WHEN COUNT(*) = 0 THEN 'None detected'
              ELSE STRING_AGG(
                name || ' (gen ' || lb_gens || ', ' || occurrence_count || 'x)',
                ', '
                ORDER BY min_gen, occurrence_count DESC
              )
            END AS summary,
            COALESCE(SUM(coi_contribution), 0) AS total_coi
          FROM common_ancestors
        )
        SELECT
          p.gen, p.path, p.id, p.name, p.sex,
          TO_CHAR(p.date_of_birth, 'YYYY-MM-DD') AS date_of_birth,
          p.registration_number, p.titles, p.obedience, p.grade,
          p.classification, p.certifications, p.hip_score, p.elbow_score,
          p.hneg, p.sire, p.dam, p.primary_photo_id,
          CASE WHEN ca.name IS NOT NULL THEN TRUE ELSE FALSE END AS is_common_ancestor,
          ca.occurrence_count, ca.lb_gens AS appears_in_generations,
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

      const targetRow = rows.find((r) => r.gen === 0);
      if (!targetRow) {
        return NextResponse.json(
          { error: "Invalid pedigree data" },
          { status: 500 },
        );
      }

      const ancestors = rows
        .filter((r) => r.gen > 0)
        .map((r) => ({
          id: r.id,
          name: r.name,
          sex: r.sex as "M" | "F" | null,
          date_of_birth:
            r.date_of_birth && typeof r.date_of_birth === "string"
              ? new Date(r.date_of_birth)
              : null,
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

      const linebreeding = rows
        .filter((r) => r.is_common_ancestor && r.gen > 0)
        .reduce(
          (
            acc: Array<{ name: string; lb_gens: string; min_gen: number }>,
            r,
          ) => {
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

      pedigreeData = {
        target: {
          id: targetRow.id,
          name: targetRow.name,
          sex: targetRow.sex as "M" | "F" | null,
          date_of_birth:
            targetRow.date_of_birth &&
            typeof targetRow.date_of_birth === "string"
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

      await cache.set(cacheKey, pedigreeData, CACHE_TTL.LONG);
    }

    // Fetch linebreeding analysis
    const lbResult = await pool.query(
      `
      WITH RECURSIVE pedigree AS (
        SELECT
          id, name, sex, date_of_birth, sire, dam,
          registration_number, titles, obedience, grade,
          hip_score, elbow_score, classification, certifications, hneg, colour,
          ''::TEXT AS path, 0 AS gen, name AS ancestor_name
        FROM (
          SELECT * FROM dogs
          WHERE normalize_dog_name(name) = normalize_dog_name($1) AND activated = TRUE
          LIMIT 1
        ) AS base_dog

        UNION ALL

        SELECT
          combined.id, combined.name, combined.sex, combined.date_of_birth,
          combined.sire, combined.dam,
          combined.registration_number, combined.titles, combined.obedience, combined.grade,
          combined.hip_score, combined.elbow_score, combined.classification, combined.certifications,
          combined.hneg, combined.colour, combined.path, combined.gen, combined.ancestor_name
        FROM pedigree p
        CROSS JOIN LATERAL (
          SELECT
            s.id, s.name, s.sex, s.date_of_birth, s.sire, s.dam,
            s.registration_number, s.titles, s.obedience, s.grade,
            s.hip_score, s.elbow_score, s.classification, s.certifications, s.hneg, s.colour,
            p.path || 'S' AS path, p.gen + 1 AS gen, s.name AS ancestor_name
          FROM dogs s
          WHERE normalize_dog_name(p.sire) = normalize_dog_name(s.name)
            AND p.sire IS NOT NULL AND p.sire != '' AND s.activated = TRUE
          UNION ALL
          SELECT
            d.id, d.name, d.sex, d.date_of_birth, d.sire, d.dam,
            d.registration_number, d.titles, d.obedience, d.grade,
            d.hip_score, d.elbow_score, d.classification, d.certifications, d.hneg, d.colour,
            p.path || 'D' AS path, p.gen + 1 AS gen, d.name AS ancestor_name
          FROM dogs d
          WHERE normalize_dog_name(p.dam) = normalize_dog_name(d.name)
            AND p.dam IS NOT NULL AND p.dam != '' AND d.activated = TRUE
        ) combined
        WHERE p.gen < 5
      ),
      common_ancestors AS (
        SELECT
          ancestor_name AS name,
          normalize_dog_name(ancestor_name) AS name_normalized,
          COUNT(*) AS occurrence_count,
          STRING_AGG(DISTINCT gen::TEXT, '-' ORDER BY gen::TEXT) AS generations,
          MIN(gen) AS first_gen,
          ARRAY_AGG(path ORDER BY path) AS paths,
          SUM(POWER(0.5, gen + 1)) AS coi_contribution
        FROM pedigree
        WHERE gen > 0
        GROUP BY ancestor_name, normalize_dog_name(ancestor_name)
        HAVING COUNT(*) > 1
      ),
      linebreeding_summary AS (
        SELECT
          CASE
            WHEN COUNT(*) = 0 THEN 'None detected'
            ELSE STRING_AGG(
              name || ' (gen ' || generations || ', ' || occurrence_count || 'x)',
              ', '
              ORDER BY first_gen, occurrence_count DESC
            )
          END AS summary,
          COALESCE(SUM(coi_contribution), 0) AS total_coi
        FROM common_ancestors
      )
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
              'first_gen', ca.first_gen,
              'paths', ca.paths,
              'coi_contribution', ca.coi_contribution
            )
            ORDER BY ca.first_gen, ca.occurrence_count DESC
          ) FILTER (WHERE ca.name IS NOT NULL),
          '[]'::json
        ) AS common_ancestors
      FROM linebreeding_summary ls
      LEFT JOIN common_ancestors ca ON true
      GROUP BY ls.total_coi, ls.summary;
      `,
      [dogName],
    );

    const lbRow = lbResult.rows[0];
    const coiPercentage = parseFloat(lbRow?.coi_percentage) || 0;

    const linebreedingAnalysis: LinebreedingAnalysis = {
      coi_percentage: coiPercentage,
      coi_classification: classifyCOI(coiPercentage),
      common_ancestors: lbRow?.common_ancestors || [],
      summary: lbRow?.summary || "No common ancestors detected",
    };

    // Generate PDF
    const pdfStream = await renderToStream(
      <PedigreePDF
        pedigree={pedigreeData}
        linebreeding={linebreedingAnalysis}
      />,
    );

    // Convert stream to buffer
    const chunks: Buffer[] = [];
    for await (const chunk of pdfStream) {
      chunks.push(Buffer.from(chunk));
    }
    const pdfBuffer = Buffer.concat(chunks);

    // Return PDF as download
    const filename = `${slug}-pedigree.pdf`;
    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    console.error("[API] Error generating PDF:", error);
    return NextResponse.json(
      { error: "Failed to generate PDF" },
      { status: 500 },
    );
  }
}

// Helper function to classify COI
function classifyCOI(coiPercentage: number): string {
  if (coiPercentage === 0) return "No inbreeding detected";
  if (coiPercentage < 6.25) return "Low inbreeding (<6.25%)";
  if (coiPercentage < 12.5) return "Moderate inbreeding (6.25-12.5%)";
  if (coiPercentage < 25) return "High inbreeding (12.5-25%)";
  return "Very high inbreeding (>25%)";
}
