import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { cache, progenyKey, CACHE_TTL } from "@/lib/cache";
import {
  DogSchema,
  ProgenyResponseSchema,
  type Dog,
  type ProgenyResponse,
} from "@/lib/schemas/dog";
import { getPrimaryPhotosByDogNames } from "@/lib/dog-photos";
import { z } from "zod";

/**
 * Query Parameters Validation Schema
 */
const ProgenyQuerySchema = z.object({
  sex: z.enum(["M", "F", "all"]).optional().default("all"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

/**
 * GET /api/dogs/[identifier]/progeny
 * Fetch offspring (progeny) of a dog by slug
 *
 * Features:
 * - Finds dogs where sire OR dam matches the parent name
 * - Uses normalize_dog_name() for accurate matching
 * - Pagination support (page, limit)
 * - Filter by sex (M/F/all)
 * - Caches results for 1 hour
 *
 * Query parameters:
 * - sex: Filter by sex (M, F, or all) - default: all
 * - page: Page number for pagination - default: 1
 * - limit: Results per page (max 100) - default: 20
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ identifier: string }> },
) {
  try {
    const { identifier } = await context.params;

    // Convert slug to dog name (replace hyphens with spaces)
    const dogName = identifier.replace(/-/g, " ");

    // Parse and validate query parameters
    const { searchParams } = new URL(request.url);
    const queryParams = ProgenyQuerySchema.parse({
      sex: searchParams.get("sex") || "all",
      page: searchParams.get("page") || "1",
      limit: searchParams.get("limit") || "20",
    });

    const { sex, page, limit } = queryParams;
    const offset = (page - 1) * limit;

    // Generate cache key
    const cacheKey = progenyKey(identifier, sex, page, limit);

    // Try to get from cache first
    const cached = await cache.get<ProgenyResponse>(cacheKey);

    if (cached) {
      return NextResponse.json({
        ...cached,
        cached: true,
      });
    }

    // Build WHERE conditions
    const conditions = [
      "activated = TRUE",
      "(normalize_dog_name(sire) = normalize_dog_name($1) OR normalize_dog_name(dam) = normalize_dog_name($1))",
    ];

    const params: unknown[] = [dogName];
    let paramIndex = 2;

    // Add sex filter if not "all"
    if (sex !== "all") {
      conditions.push(`sex = $${paramIndex}`);
      params.push(sex);
      paramIndex++;
    }

    // Query to get total count
    const countSql = `
      SELECT COUNT(*) as total
      FROM dogs
      WHERE ${conditions.join(" AND ")}
    `;

    const countResult = await query<{ total: string }>(countSql, params);
    const total = parseInt(countResult[0]?.total || "0", 10);

    // Query to get progeny with pagination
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
      WHERE ${conditions.join(" AND ")}
      ORDER BY date_of_birth DESC NULLS LAST, name
      LIMIT $${paramIndex}
      OFFSET $${paramIndex + 1}
    `;

    params.push(limit, offset);

    // Execute query
    const rows = await query<Dog>(sql, params);

    // Validate results with Zod
    const validatedProgeny = rows.map((row) => DogSchema.parse(row));

    // Calculate total pages
    const totalPages = Math.ceil(total / limit);

    // Fetch primary photo per dog in a single query, keyed by name
    const photoMap = await getPrimaryPhotosByDogNames(
      validatedProgeny.map((d) => d.name),
    );
    const photos: Record<string, string> = {};
    for (const [name, photo] of photoMap.entries()) {
      const url = photo.thumbnailUrl || photo.carouselUrl || photo.url;
      if (url) photos[name] = url;
    }

    // Validate response with Zod schema
    const response = ProgenyResponseSchema.parse({
      progeny: validatedProgeny,
      total,
      page,
      limit,
      totalPages,
      photos,
      cached: false,
    });

    // Cache for 1 hour
    await cache.set(cacheKey, response, CACHE_TTL.MEDIUM);

    return NextResponse.json(response);
  } catch (error) {
    console.error("[API] Error fetching progeny:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid query parameters", details: error.issues },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { error: "Failed to fetch progeny data" },
      { status: 500 },
    );
  }
}
