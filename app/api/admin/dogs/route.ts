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
}

/**
 * GET /api/admin/dogs
 * Paginated list endpoint for admin dog management
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(10, parseInt(searchParams.get("limit") || "50")));
    const searchQuery = searchParams.get("q")?.trim() || "";
    const offset = (page - 1) * limit;

    let sql: string;
    let countSql: string;
    let params: (string | number)[];
    let countParams: string[];

    if (searchQuery && searchQuery.length >= 2) {
      const likePattern = `%${searchQuery}%`;
      sql = `
        SELECT id, name, sex, date_of_birth, is_stud_dog, is_female, is_upcoming, activated
        FROM dogs
        WHERE name ILIKE $1 OR name % $2
        ORDER BY similarity(name, $2) DESC, name
        LIMIT $3 OFFSET $4
      `;
      countSql = `SELECT COUNT(*) as total FROM dogs WHERE name ILIKE $1 OR name % $2`;
      params = [likePattern, searchQuery, limit, offset];
      countParams = [likePattern, searchQuery];
    } else {
      sql = `
        SELECT id, name, sex, date_of_birth, is_stud_dog, is_female, is_upcoming, activated
        FROM dogs
        ORDER BY name
        LIMIT $1 OFFSET $2
      `;
      countSql = `SELECT COUNT(*) as total FROM dogs`;
      params = [limit, offset];
      countParams = [];
    }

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
