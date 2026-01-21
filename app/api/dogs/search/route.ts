import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { z } from "zod";

/**
 * Dog Typeahead Search Result
 * Minimal subset for autocomplete/typeahead functionality
 */
interface DogTypeaheadResult {
  id: number;
  name: string;
  sex: "M" | "F" | null;
  date_of_birth: string | null;
}

/**
 * GET /api/dogs/search
 * Lightweight typeahead search endpoint for dog name autocomplete
 *
 * Features:
 * - Fast fuzzy matching using pg_trgm
 * - Returns only essential fields (id, name, sex, date_of_birth)
 * - Minimum 2 character query length
 * - Maximum 20 results
 * - Only searches activated dogs
 * - Ordered by similarity score descending
 *
 * Query Parameters:
 * - q: Search query string (required, min 2 chars)
 *
 * Response Format:
 * {
 *   "dogs": [
 *     { "id": 1, "name": "Rhosyn Example", "sex": "M", "date_of_birth": "2020-01-15" },
 *     ...
 *   ]
 * }
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q");
    const sexFilter = searchParams.get("sex"); // Optional: 'M' or 'F'

    // Return empty array if query is missing or too short
    if (!q || q.trim().length < 2) {
      return NextResponse.json({ dogs: [] }, { status: 200 });
    }

    const searchQuery = q.trim();

    // Validate query length (max 200 characters)
    if (searchQuery.length > 200) {
      return NextResponse.json(
        { error: "Search query too long (max 200 characters)" },
        { status: 400 },
      );
    }

    // Validate sex filter if provided
    if (sexFilter && sexFilter !== "M" && sexFilter !== "F") {
      return NextResponse.json(
        { error: "Invalid sex filter (must be 'M' or 'F')" },
        { status: 400 },
      );
    }

    // Build SQL query with pg_trgm fuzzy matching
    // Uses similarity() function and % operator for trigram matching
    // Orders by similarity score (best matches first)
    const likePattern = `%${searchQuery}%`;

    let sql: string;
    let params: (string | null)[];

    if (sexFilter) {
      sql = `
        SELECT
          id,
          name,
          sex,
          date_of_birth
        FROM dogs
        WHERE activated = TRUE
          AND sex = $3
          AND (name ILIKE $1 OR name % $2)
        ORDER BY similarity(name, $2) DESC, name
        LIMIT 20
      `;
      params = [likePattern, searchQuery, sexFilter];
    } else {
      sql = `
        SELECT
          id,
          name,
          sex,
          date_of_birth
        FROM dogs
        WHERE activated = TRUE
          AND (name ILIKE $1 OR name % $2)
        ORDER BY similarity(name, $2) DESC, name
        LIMIT 20
      `;
      params = [likePattern, searchQuery];
    }

    // Execute query with ILIKE pattern and trigram similarity
    const results = await query<DogTypeaheadResult>(sql, params);

    return NextResponse.json({ dogs: results }, { status: 200 });
  } catch (error) {
    console.error("[API] Dog typeahead search error:", error);

    // Check for Zod validation errors
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid search parameters", details: error.issues },
        { status: 400 },
      );
    }

    // Generic error response
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
