import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { cache, CACHE_KEYS, CACHE_TTL } from "@/lib/cache";
import { z } from "zod";

/**
 * Encyclopedia API Endpoint
 *
 * Features:
 * - Query encyclopedia terms from PayloadCMS
 * - Search/filter by term or category
 * - Cache with ValKey (24 hour TTL)
 * - Alphabetical sorting
 *
 * Query parameters:
 * - search: search term (optional)
 * - category: filter by category (optional)
 * - letter: filter by first letter (optional)
 * - limit: max results (optional, default 100)
 * - offset: pagination offset (optional, default 0)
 */

const EncyclopediaTermSchema = z.object({
  id: z.number(),
  term: z.string(),
  definition: z.any(),
  category: z.enum(["german", "anatomy", "breeding", "show", "general"]),
  pronunciation: z.string().nullable().optional(),
  active: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

type EncyclopediaTerm = z.infer<typeof EncyclopediaTermSchema>;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Parse query parameters
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";
    const letter = searchParams.get("letter")?.toUpperCase() || "";
    const limit = Math.min(
      parseInt(searchParams.get("limit") || "100", 10),
      500,
    );
    const offset = Math.max(parseInt(searchParams.get("offset") || "0", 10), 0);

    // Generate cache key
    const cacheKey = `${CACHE_KEYS.CONTENT}encyclopedia:search:${search}:cat:${category}:letter:${letter}:limit:${limit}:offset:${offset}`;

    // Check cache first
    const cached = await cache.get<{
      terms: EncyclopediaTerm[];
      total: number;
      availableLetters: string[];
    }>(cacheKey);

    if (cached) {
      return NextResponse.json(
        {
          terms: cached.terms,
          total: cached.total,
          availableLetters: cached.availableLetters,
          limit,
          offset,
          cached: true,
        },
        { status: 200 },
      );
    }

    // Build SQL query
    const whereClauses: string[] = ["active = TRUE"];
    const params: (string | number)[] = [];
    let paramIndex = 1;

    if (search) {
      whereClauses.push(`term ILIKE $${paramIndex}`);
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (category) {
      whereClauses.push(`category = $${paramIndex}`);
      params.push(category);
      paramIndex++;
    }

    if (letter) {
      whereClauses.push(`UPPER(SUBSTRING(term, 1, 1)) = $${paramIndex}`);
      params.push(letter);
      paramIndex++;
    }

    const whereClause =
      whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";

    // Query for encyclopedia terms
    const sql = `
      SELECT
        id,
        term,
        definition,
        category,
        pronunciation,
        active,
        "createdAt",
        "updatedAt"
      FROM encyclopedia
      ${whereClause}
      ORDER BY term ASC
      LIMIT $${paramIndex}
      OFFSET $${paramIndex + 1}
    `;

    params.push(limit, offset);

    // Get total count for pagination
    const countSql = `
      SELECT COUNT(*) as total
      FROM encyclopedia
      ${whereClause}
    `;

    // Get available letters (for alphabet navigation)
    const lettersSql = `
      SELECT DISTINCT UPPER(SUBSTRING(term, 1, 1)) as letter
      FROM encyclopedia
      WHERE active = TRUE
      ORDER BY letter ASC
    `;

    // Execute queries
    const [terms, countResult, lettersResult] = await Promise.all([
      query<Record<string, unknown>>(sql, params),
      query<{ total: string }>(countSql, params.slice(0, -2)),
      query<{ letter: string }>(lettersSql),
    ]);

    const total = parseInt(countResult[0]?.total || "0", 10);
    const availableLetters = lettersResult.map((row) => row.letter);

    // Validate results with Zod
    const validatedTerms = terms.map((row) => {
      return EncyclopediaTermSchema.parse({
        ...row,
        createdAt:
          row.createdAt instanceof Date
            ? row.createdAt.toISOString()
            : row.createdAt,
        updatedAt:
          row.updatedAt instanceof Date
            ? row.updatedAt.toISOString()
            : row.updatedAt,
      });
    });

    // Fetch related terms for each term (if they have relatedTerms field)
    // This would require a join with a relatedTerms junction table
    // For now, we'll skip this and add it later if needed

    // Cache results for 24 hours
    const cacheData = {
      terms: validatedTerms,
      total,
      availableLetters,
    };
    await cache.set(cacheKey, cacheData, CACHE_TTL.LONG);

    return NextResponse.json(
      {
        terms: validatedTerms,
        total,
        availableLetters,
        limit,
        offset,
        cached: false,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[API] Encyclopedia error:", error);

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
