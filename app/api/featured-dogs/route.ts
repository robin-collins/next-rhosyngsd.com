import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { cache, CACHE_KEYS, CACHE_TTL } from "@/lib/cache";
import { DogSchema } from "@/lib/schemas/dog";
import type { Dog } from "@/lib/schemas/dog";
import { z } from "zod";

/**
 * Featured Dogs API Endpoint
 *
 * Returns both featured stud dogs and breeding females for the landing page.
 *
 * Features:
 * - Fetches stud dogs (is_stud_dog = true) and females (is_female = true)
 * - Limited to top 3 of each type for landing page
 * - Cache with ValKey (1 hour TTL)
 * - Include photo references
 * - Sorted by display_order, then name
 *
 * Query parameters:
 * - limit: max results per type (optional, default 3, max 10)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Parse limit parameter
    const limit = Math.min(parseInt(searchParams.get("limit") || "3", 10), 10);

    // Generate cache key
    const cacheKey = `${CACHE_KEYS.FEATURED_DOGS}landing:limit:${limit}`;

    // Check cache first
    const cached = await cache.get<{ studDogs: Dog[]; females: Dog[] }>(
      cacheKey,
    );
    if (cached) {
      return NextResponse.json(
        {
          studDogs: cached.studDogs,
          females: cached.females,
          limit,
          cached: true,
        },
        { status: 200 },
      );
    }

    // SQL query for featured dogs with photos
    const dogSql = `
      SELECT
        d.id,
        d.name,
        d.sex,
        d.date_of_birth,
        d.registration_number,
        d.sire,
        d.dam,
        d.titles,
        d.obedience,
        d.grade,
        d.classification,
        d.certifications,
        d.hip_score,
        d.elbow_score,
        d.hneg,
        d.colour,
        d.height,
        d.eye_colour,
        d.owner,
        d.breeder,
        d.imported,
        d.microchip_tattoo,
        d.survey_critique,
        d.surveyor,
        d.faults_virtues,
        d.breeding_advice,
        d.linebreeding,
        d.show_results,
        d.is_stud_dog,
        d.is_female,
        d.is_upcoming,
        d.display_order,
        d.activated,
        d.created_at,
        d.updated_at,
        (SELECT payload_media_id
         FROM dog_photos dp
         WHERE dp.dog_name = d.name
           AND dp.activated = TRUE
         ORDER BY dp.display_order
         LIMIT 1) AS primary_photo_id
      FROM dogs d
      WHERE d.activated = TRUE
        AND (d.is_stud_dog = TRUE OR d.is_female = TRUE)
      ORDER BY d.display_order, d.name
      LIMIT $1
    `;

    // Execute query
    const dogs = await query<Dog & { primary_photo_id: number | null }>(
      dogSql,
      [limit * 2],
    );

    // Split into stud dogs and females
    const studDogs: Dog[] = [];
    const females: Dog[] = [];

    for (const row of dogs) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { primary_photo_id, ...dogData } = row;
      const validatedDog = DogSchema.parse(dogData);

      if (validatedDog.is_stud_dog && studDogs.length < limit) {
        studDogs.push(validatedDog);
      }
      if (validatedDog.is_female && females.length < limit) {
        females.push(validatedDog);
      }

      // Break early if we have enough of both
      if (studDogs.length >= limit && females.length >= limit) {
        break;
      }
    }

    // Cache results for 1 hour
    const cacheData = { studDogs, females };
    await cache.set(cacheKey, cacheData, CACHE_TTL.MEDIUM);

    return NextResponse.json(
      {
        studDogs,
        females,
        limit,
        cached: false,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[API] Featured dogs error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid data", details: error.issues },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
