import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { cache, featuredDogsKey, CACHE_TTL } from "@/lib/cache";
import { DogSchema } from "@/lib/schemas/dog";
import type { Dog } from "@/lib/schemas/dog";
import { z } from "zod";

/**
 * Breeding Females API Endpoint
 *
 * Features:
 * - Fetches all active breeding females (is_female = TRUE, activated = TRUE)
 * - Caches results for 1 hour
 * - Supports pagination
 * - Ordered by display_order and name
 *
 * Query parameters:
 * - page: page number (optional, default 1)
 * - limit: results per page (optional, default 20, max 100)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Parse pagination parameters
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(
      Math.max(1, parseInt(searchParams.get("limit") || "20", 10)),
      100,
    );
    const offset = (page - 1) * limit;

    // Generate cache key
    const cacheKey = `${featuredDogsKey("female")}:page-${page}:limit-${limit}`;

    // Check cache first
    const cached = await cache.get<{ dogs: Dog[]; total: number }>(cacheKey);
    if (cached) {
      return NextResponse.json(
        {
          dogs: cached.dogs,
          total: cached.total,
          page,
          limit,
          totalPages: Math.ceil(cached.total / limit),
          cached: true,
        },
        { status: 200 },
      );
    }

    // Build SQL query for breeding females
    const sql = `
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
        updated_at
      FROM dogs
      WHERE is_female = TRUE
        AND activated = TRUE
      ORDER BY display_order ASC, name ASC
      LIMIT $1 OFFSET $2
    `;

    // Get total count for pagination
    const countSql = `
      SELECT COUNT(*) as total
      FROM dogs
      WHERE is_female = TRUE
        AND activated = TRUE
    `;

    // Execute queries in parallel
    const [dogsResult, countResult] = await Promise.all([
      query<Dog>(sql, [limit, offset]),
      query<{ total: string }>(countSql),
    ]);

    const total = parseInt(countResult[0]?.total || "0", 10);

    // Validate results with Zod
    const validatedDogs = dogsResult.map((row) => DogSchema.parse(row));

    // Cache results for 1 hour
    await cache.set(cacheKey, { dogs: validatedDogs, total }, CACHE_TTL.MEDIUM);

    return NextResponse.json(
      {
        dogs: validatedDogs,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        cached: false,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[API] Breeding females error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid data format", details: error.issues },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
