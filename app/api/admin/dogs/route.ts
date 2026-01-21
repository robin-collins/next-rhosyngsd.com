import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

interface DogListResult {
  id: number;
  name: string;
  sex: string | null;
  date_of_birth: string | null;
  is_stud_dog: boolean;
  is_female: boolean;
  is_upcoming: boolean;
  activated: boolean;
  grade: string | null;
}

/**
 * GET /api/admin/dogs
 * Paginated list endpoint for admin dog management
 *
 * Query params:
 * - page: Page number (default: 1)
 * - limit: Items per page (default: 50, max: 100)
 * - q: Search query (fuzzy name match)
 * - sex: Filter by sex ('M' or 'F')
 * - grade: Filter by grade ('Ex', 'VG', 'G', 'Suff')
 * - is_stud_dog: Filter featured stud dogs ('true')
 * - is_female: Filter featured females ('true')
 * - is_upcoming: Filter upcoming dogs ('true')
 * - activated: Filter by active status ('true' or 'false')
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(10, parseInt(searchParams.get("limit") || "50")));
    const searchQuery = searchParams.get("q")?.trim() || "";
    const offset = (page - 1) * limit;

    // Filter parameters
    const sexFilter = searchParams.get("sex");
    const gradeFilter = searchParams.get("grade");
    const isStudDog = searchParams.get("is_stud_dog");
    const isFemale = searchParams.get("is_female");
    const isUpcoming = searchParams.get("is_upcoming");
    const activated = searchParams.get("activated");

    // Build WHERE conditions
    const conditions: string[] = [];
    const params: (string | number | boolean)[] = [];
    let paramIndex = 1;

    // Search query condition
    if (searchQuery && searchQuery.length >= 2) {
      const likePattern = `%${searchQuery}%`;
      conditions.push(`(name ILIKE $${paramIndex} OR name % $${paramIndex + 1})`);
      params.push(likePattern, searchQuery);
      paramIndex += 2;
    }

    // Sex filter
    if (sexFilter === "M" || sexFilter === "F") {
      conditions.push(`sex = $${paramIndex}`);
      params.push(sexFilter);
      paramIndex++;
    }

    // Grade filter
    if (gradeFilter && ["Ex", "VG", "G", "Suff"].includes(gradeFilter)) {
      conditions.push(`grade = $${paramIndex}`);
      params.push(gradeFilter);
      paramIndex++;
    }

    // Featured flags
    if (isStudDog === "true") {
      conditions.push("is_stud_dog = TRUE");
    }
    if (isFemale === "true") {
      conditions.push("is_female = TRUE");
    }
    if (isUpcoming === "true") {
      conditions.push("is_upcoming = TRUE");
    }

    // Activated filter
    if (activated === "true") {
      conditions.push("activated = TRUE");
    } else if (activated === "false") {
      conditions.push("activated = FALSE");
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    // Build ORDER BY
    const orderBy = searchQuery && searchQuery.length >= 2
      ? `ORDER BY similarity(name, $2) DESC, name`
      : "ORDER BY name";

    // Main query
    const sql = `
      SELECT id, name, sex, date_of_birth, is_stud_dog, is_female, is_upcoming, activated, grade
      FROM dogs
      ${whereClause}
      ${orderBy}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    params.push(limit, offset);

    // Count query (without LIMIT/OFFSET)
    const countSql = `SELECT COUNT(*) as total FROM dogs ${whereClause}`;
    const countParams = params.slice(0, -2); // Remove limit and offset

    const [dogs, countResult] = await Promise.all([
      query<DogListResult>(sql, params),
      query<{ total: string }>(countSql, countParams),
    ]);

    const total = parseInt(countResult[0]?.total || "0");

    return NextResponse.json({
      dogs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("[API] Admin dogs list error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
