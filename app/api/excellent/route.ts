import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { cache, featuredDogsKey, CACHE_TTL } from "@/lib/cache";
import { DogSchema } from "@/lib/schemas/dog";
import type { Dog } from "@/lib/schemas/dog";
import { z } from "zod";

/**
 * Excellent Dogs API Endpoint
 *
 * Features:
 * - Query excellent graded dogs (grade = 'Ex' AND name LIKE 'Rhosyn%')
 * - Uses the excellent_dogs view from PostgreSQL
 * - Pagination support (limit, offset)
 * - Cache with ValKey (1 hour TTL)
 * - Include photo references
 * - Sorted by name
 *
 * Query parameters:
 * - limit: max results (optional, default 50, max 100)
 * - offset: pagination offset (optional, default 0)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Parse pagination parameters
    const limit = Math.min(
      parseInt(searchParams.get("limit") || "50", 10),
      100,
    );
    const offset = Math.max(parseInt(searchParams.get("offset") || "0", 10), 0);

    // Generate cache key
    const cacheKey = `${featuredDogsKey("excellent")}:limit:${limit}:offset:${offset}`;

    // Check cache first
    const cached = await cache.get<{ dogs: Dog[]; total: number }>(cacheKey);
    if (cached) {
      return NextResponse.json(
        {
          dogs: cached.dogs,
          total: cached.total,
          limit,
          offset,
          cached: true,
        },
        { status: 200 },
      );
    }

    // Query for excellent dogs with photo references
    const sql = `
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
        AND d.grade = 'Ex'
        AND d.name LIKE 'Rhosyn%'
      ORDER BY d.name
      LIMIT $1
      OFFSET $2
    `;

    // Get total count for pagination
    const countSql = `
      SELECT COUNT(*) as total
      FROM dogs
      WHERE activated = TRUE
        AND grade = 'Ex'
        AND name LIKE 'Rhosyn%'
    `;

    // Execute queries
    const [dogs, countResult] = await Promise.all([
      query<Dog & { primary_photo_id: number | null }>(sql, [limit, offset]),
      query<{ total: string }>(countSql),
    ]);

    const total = parseInt(countResult[0]?.total || "0", 10);

    // Validate results with Zod
    const validatedDogs = dogs.map((row) => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { primary_photo_id, ...dogData } = row;
      return DogSchema.parse(dogData);
    });

    // Cache results for 1 hour
    const cacheData = { dogs: validatedDogs, total };
    await cache.set(cacheKey, cacheData, CACHE_TTL.MEDIUM);

    return NextResponse.json(
      {
        dogs: validatedDogs,
        total,
        limit,
        offset,
        cached: false,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[API] Excellent dogs error:", error);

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
