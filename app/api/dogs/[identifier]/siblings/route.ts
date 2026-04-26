import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { cache, CACHE_KEYS, CACHE_TTL } from "@/lib/cache";
import {
  SiblingsResponseSchema,
  type SiblingsResponse,
  type Dog,
} from "@/lib/schemas/dog";

/**
 * GET /api/dogs/[identifier]/siblings
 * Fetch a dog's siblings grouped by relationship type
 *
 * Categories:
 * - Full siblings: Same sire AND dam
 * - Paternal half-siblings: Same sire only
 * - Maternal half-siblings: Same dam only
 *
 * Uses normalize_dog_name() for matching parent names
 * Caches results for 1 hour
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ identifier: string }> },
) {
  try {
    const { identifier } = await context.params;

    // Convert slug to dog name (replace hyphens with spaces)
    const dogName = identifier.replace(/-/g, " ");

    // Try to get from cache first
    const cacheKey = `${CACHE_KEYS.DOG_PROFILE}${identifier}:siblings`;
    const cached = await cache.get<SiblingsResponse>(cacheKey);

    if (cached) {
      return NextResponse.json(cached);
    }

    // First, get the target dog to retrieve sire and dam
    const targetDogQuery = `
      SELECT
        id,
        name,
        sire,
        dam
      FROM dogs
      WHERE normalize_dog_name(name) = normalize_dog_name($1)
        AND activated = TRUE
      LIMIT 1
    `;

    const targetDogRows = await query<{
      id: number;
      name: string;
      sire: string | null;
      dam: string | null;
    }>(targetDogQuery, [dogName]);

    if (targetDogRows.length === 0) {
      return NextResponse.json({ error: "Dog not found" }, { status: 404 });
    }

    const targetDog = targetDogRows[0];
    if (!targetDog) {
      return NextResponse.json({ error: "Dog not found" }, { status: 404 });
    }

    // If dog has no parents, no siblings possible
    if (!targetDog.sire && !targetDog.dam) {
      const emptyResponse: SiblingsResponse = {
        target_dog: {
          id: targetDog.id,
          name: targetDog.name,
          sire: targetDog.sire,
          dam: targetDog.dam,
        },
        full_siblings: [],
        paternal_half_siblings: [],
        maternal_half_siblings: [],
        counts: {
          full: 0,
          paternal: 0,
          maternal: 0,
          total: 0,
        },
      };

      await cache.set(cacheKey, emptyResponse, CACHE_TTL.MEDIUM);
      return NextResponse.json(emptyResponse);
    }

    // Query for siblings
    // Logic:
    // - Full siblings: same sire AND same dam
    // - Paternal half-siblings: same sire but different dam
    // - Maternal half-siblings: same dam but different sire
    const siblingsQuery = `
      SELECT
        id,
        name,
        sex,
        date_of_birth,
        registration_number,
        sire,
        dam,
        titles,
        obedience,
        grade,
        classification,
        certifications,
        hip_score,
        elbow_score,
        hneg,
        colour,
        height,
        eye_colour,
        owner,
        breeder,
        imported,
        microchip_tattoo,
        survey_critique,
        surveyor,
        faults_virtues,
        breeding_advice,
        linebreeding,
        show_results,
        is_stud_dog,
        is_female,
        is_upcoming,
        display_order,
        activated,
        created_at,
        updated_at,
        CASE
          WHEN $2::text IS NOT NULL AND normalize_dog_name(sire) = normalize_dog_name($2::text)
           AND $3::text IS NOT NULL AND normalize_dog_name(dam) = normalize_dog_name($3::text)
          THEN 'full'
          WHEN $2::text IS NOT NULL AND normalize_dog_name(sire) = normalize_dog_name($2::text)
          THEN 'paternal'
          WHEN $3::text IS NOT NULL AND normalize_dog_name(dam) = normalize_dog_name($3::text)
          THEN 'maternal'
          ELSE 'none'
        END AS sibling_category
      FROM dogs
      WHERE activated = TRUE
        AND id != $1
        AND (
          ($2::text IS NOT NULL AND normalize_dog_name(sire) = normalize_dog_name($2::text))
          OR
          ($3::text IS NOT NULL AND normalize_dog_name(dam) = normalize_dog_name($3::text))
        )
      ORDER BY sibling_category, date_of_birth DESC NULLS LAST, name
    `;

    const siblingRows = await query<
      Dog & { sibling_category: "full" | "paternal" | "maternal" | "none" }
    >(siblingsQuery, [targetDog.id, targetDog.sire, targetDog.dam]);

    // Group siblings by category
    const fullSiblings: Dog[] = [];
    const paternalHalfSiblings: Dog[] = [];
    const maternalHalfSiblings: Dog[] = [];

    for (const row of siblingRows) {
      // Extract dog data without sibling_category
      const { sibling_category, ...dogData } = row;

      if (sibling_category === "full") {
        fullSiblings.push(dogData);
      } else if (sibling_category === "paternal") {
        paternalHalfSiblings.push(dogData);
      } else if (sibling_category === "maternal") {
        maternalHalfSiblings.push(dogData);
      }
    }

    const response: SiblingsResponse = {
      target_dog: {
        id: targetDog.id,
        name: targetDog.name,
        sire: targetDog.sire,
        dam: targetDog.dam,
      },
      full_siblings: fullSiblings,
      paternal_half_siblings: paternalHalfSiblings,
      maternal_half_siblings: maternalHalfSiblings,
      counts: {
        full: fullSiblings.length,
        paternal: paternalHalfSiblings.length,
        maternal: maternalHalfSiblings.length,
        total:
          fullSiblings.length +
          paternalHalfSiblings.length +
          maternalHalfSiblings.length,
      },
    };

    // Validate response with Zod schema
    const validated = SiblingsResponseSchema.parse(response);

    // Cache for 1 hour
    await cache.set(cacheKey, validated, CACHE_TTL.MEDIUM);

    return NextResponse.json(validated);
  } catch (error) {
    console.error("[API] Error fetching siblings:", error);
    return NextResponse.json(
      { error: "Failed to fetch siblings data" },
      { status: 500 },
    );
  }
}
