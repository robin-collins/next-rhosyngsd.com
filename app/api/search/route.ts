import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { cache, searchKey, CACHE_TTL } from "@/lib/cache";
import { DogSchema } from "@/lib/schemas/dog";
import type { Dog } from "@/lib/schemas/dog";
import { z } from "zod";

/**
 * Dog Search API Endpoint
 *
 * Features:
 * - pg_trgm fuzzy search with similarity ranking
 * - Normalized name search using normalize_dog_name()
 * - Filters: sex, is_stud_dog, is_female, is_upcoming
 * - Caches results for 5 minutes
 * - Configurable similarity threshold (default 0.3)
 * - Returns top 20 matches by default
 *
 * Query parameters:
 * - q: search query (required)
 * - sex: M or F (optional)
 * - is_stud_dog: boolean (optional)
 * - is_female: boolean (optional)
 * - is_upcoming: boolean (optional)
 * - threshold: similarity threshold 0-1 (optional, default 0.3)
 * - limit: max results (optional, default 20, max 100)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Get search query
    const q = searchParams.get("q");

    if (!q || q.trim().length === 0) {
      return NextResponse.json(
        { error: "Search query is required" },
        { status: 400 },
      );
    }

    // Validate and parse query parameters
    const sex = searchParams.get("sex");
    const isStudDog = searchParams.get("is_stud_dog") === "true";
    const isFemale = searchParams.get("is_female") === "true";
    const isUpcoming = searchParams.get("is_upcoming") === "true";
    const threshold = parseFloat(searchParams.get("threshold") || "0.3");
    const limit = Math.min(
      parseInt(searchParams.get("limit") || "20", 10),
      100,
    );

    // Validate search query length
    if (q.trim().length > 200) {
      return NextResponse.json(
        { error: "Search query too long (max 200 characters)" },
        { status: 400 },
      );
    }

    // Validate sex parameter
    if (sex && sex !== "M" && sex !== "F") {
      return NextResponse.json(
        { error: "Invalid sex parameter. Must be M or F" },
        { status: 400 },
      );
    }

    // Validate threshold
    if (threshold < 0 || threshold > 1) {
      return NextResponse.json(
        { error: "Threshold must be between 0 and 1" },
        { status: 400 },
      );
    }

    // Generate cache key
    const cacheKey = searchKey(
      `${q}:${sex || "all"}:${isStudDog}:${isFemale}:${isUpcoming}:${threshold}:${limit}`,
    );

    // Check cache first
    const cached = await cache.get<Dog[]>(cacheKey);
    if (cached) {
      return NextResponse.json(
        {
          results: cached,
          count: cached.length,
          cached: true,
        },
        { status: 200 },
      );
    }

    // Build SQL query with filters
    const params: unknown[] = [q.trim()];
    let paramIndex = 2;

    // Build WHERE conditions
    const conditions = ["activated = TRUE"];

    // Add fuzzy match condition
    conditions.push(
      `(name % $1 OR normalize_dog_name(name) % normalize_dog_name($1))`,
    );

    // Add filters
    if (sex) {
      conditions.push(`sex = $${paramIndex}`);
      params.push(sex);
      paramIndex++;
    }

    if (isStudDog) {
      conditions.push("is_stud_dog = TRUE");
    }

    if (isFemale) {
      conditions.push("is_female = TRUE");
    }

    if (isUpcoming) {
      conditions.push("is_upcoming = TRUE");
    }

    // Build final query with pg_trgm similarity search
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
        owner,
        breeder,
        is_stud_dog,
        is_female,
        is_upcoming,
        display_order,
        GREATEST(
          similarity(name, $1),
          similarity(normalize_dog_name(name), normalize_dog_name($1))
        ) AS similarity_score
      FROM dogs
      WHERE ${conditions.join(" AND ")}
        AND GREATEST(
          similarity(name, $1),
          similarity(normalize_dog_name(name), normalize_dog_name($1))
        ) > $${paramIndex}
      ORDER BY similarity_score DESC, display_order, name
      LIMIT $${paramIndex + 1}
    `;

    params.push(threshold, limit);

    // Execute query
    const results = await query<Dog & { similarity_score: number }>(
      sql,
      params,
    );

    // Validate results with Zod
    const validatedResults = results.map((row) => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { similarity_score, ...dogData } = row;
      return DogSchema.parse(dogData);
    });

    // Cache results for 5 minutes
    await cache.set(cacheKey, validatedResults, CACHE_TTL.SHORT);

    return NextResponse.json(
      {
        results: validatedResults,
        count: validatedResults.length,
        cached: false,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[API] Search error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid search parameters", details: error.issues },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
