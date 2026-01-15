import { NextRequest, NextResponse } from "next/server";
import { cache, CACHE_KEYS, CACHE_TTL } from "@/lib/cache";
import { z } from "zod";

/**
 * News API Endpoint
 *
 * Features:
 * - Query News collection from PayloadCMS
 * - Pagination support (limit, offset)
 * - Filter by year/month
 * - Cache with ValKey (1 hour TTL)
 * - Return published articles only for public access
 *
 * Query parameters:
 * - limit: max results (optional, default 10, max 50)
 * - offset: pagination offset (optional, default 0)
 * - year: filter by year (optional)
 * - month: filter by month 1-12 (optional, requires year)
 */

const NewsArticleSchema = z.object({
  id: z.union([z.string(), z.number()]),
  title: z.string(),
  slug: z.string(),
  excerpt: z.string().optional(),
  content: z.any(), // Rich text content
  featuredImage: z
    .object({
      url: z.string(),
      alt: z.string().optional(),
    })
    .nullable()
    .optional(),
  author: z
    .object({
      name: z.string(),
    })
    .optional(),
  seo: z
    .object({
      title: z.string().optional(),
      description: z.string().optional(),
    })
    .optional(),
  publishedAt: z.string(),
  status: z.enum(["draft", "published"]),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export type NewsArticle = z.infer<typeof NewsArticleSchema>;

interface NewsResponse {
  articles: NewsArticle[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
  cached: boolean;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Parse pagination parameters
    const limit = Math.min(parseInt(searchParams.get("limit") || "10", 10), 50);
    const offset = Math.max(parseInt(searchParams.get("offset") || "0", 10), 0);

    // Parse filter parameters
    const year = searchParams.get("year");
    const month = searchParams.get("month");

    // Validate month requires year
    if (month && !year) {
      return NextResponse.json(
        { error: "Month filter requires year parameter" },
        { status: 400 },
      );
    }

    // Generate cache key
    const cacheKey = `${CACHE_KEYS.CONTENT}news:limit:${limit}:offset:${offset}:year:${year || "all"}:month:${month || "all"}`;

    // Check cache first
    const cached = await cache.get<NewsResponse>(cacheKey);
    if (cached) {
      return NextResponse.json(
        {
          ...cached,
          cached: true,
        },
        { status: 200 },
      );
    }

    // TODO: Query PayloadCMS when installed
    // For now, return mock data or empty response
    const mockData = await fetchNewsFromPayload({ limit, offset, year, month });

    const response: NewsResponse = {
      articles: mockData.articles,
      total: mockData.total,
      limit,
      offset,
      hasMore: offset + limit < mockData.total,
      cached: false,
    };

    // Cache results for 1 hour
    await cache.set(cacheKey, response, CACHE_TTL.MEDIUM);

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("[API] News error:", error);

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

/**
 * Fetch news from PayloadCMS
 * This will be implemented once PayloadCMS is installed
 */
async function fetchNewsFromPayload({
  limit,
  offset,
  year,
  month,
}: {
  limit: number;
  offset: number;
  year: string | null;
  month: string | null;
}): Promise<{ articles: NewsArticle[]; total: number }> {
  // Check if PayloadCMS is available
  try {
    // Dynamic import to avoid errors when PayloadCMS is not installed
    const { getPayload } = await import("payload");
    const config = await import("@/payload.config");
    const payload = await getPayload({ config: config.default });

    // Build where clause for filters
    const where: Record<string, unknown> = {
      status: { equals: "published" },
    };

    // Add date filters if provided
    if (year) {
      const yearNum = parseInt(year);
      const monthNum = month ? parseInt(month) : null;

      if (monthNum) {
        // Filter by specific month
        const startDate = new Date(yearNum, monthNum - 1, 1);
        const endDate = new Date(yearNum, monthNum, 0, 23, 59, 59);

        where.publishedAt = {
          greater_than_equal: startDate.toISOString(),
          less_than_equal: endDate.toISOString(),
        };
      } else {
        // Filter by year only
        const startDate = new Date(yearNum, 0, 1);
        const endDate = new Date(yearNum, 11, 31, 23, 59, 59);

        where.publishedAt = {
          greater_than_equal: startDate.toISOString(),
          less_than_equal: endDate.toISOString(),
        };
      }
    }

    // Query news collection
    const result = await payload.find({
      collection: "news",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      where: where as any,
      limit,
      page: Math.floor(offset / limit) + 1,
      sort: "-publishedAt", // Newest first
      depth: 2, // Include author and media relations
    });

    // Transform and validate results
    const articles = result.docs.map((doc: Record<string, unknown>) => {
      const featuredImage =
        doc.featuredImage &&
        typeof doc.featuredImage === "object" &&
        doc.featuredImage !== null
          ? (doc.featuredImage as { url?: string; alt?: string })
          : null;

      const author =
        doc.author && typeof doc.author === "object" && doc.author !== null
          ? (doc.author as { name?: string })
          : null;

      const seo =
        doc.seo && typeof doc.seo === "object" && doc.seo !== null
          ? (doc.seo as { title?: string; description?: string })
          : undefined;

      const article: NewsArticle = {
        id: doc.id as string | number,
        title: doc.title as string,
        slug: doc.slug as string,
        excerpt: (doc.excerpt as string | undefined) || undefined,
        content: doc.content,
        featuredImage:
          featuredImage?.url
            ? {
                url: featuredImage.url,
                alt: featuredImage.alt || (doc.title as string),
              }
            : null,
        author: author?.name
          ? {
              name: author.name,
            }
          : undefined,
        seo,
        publishedAt: doc.publishedAt as string,
        status: doc.status as "draft" | "published",
        createdAt: doc.createdAt as string | undefined,
        updatedAt: doc.updatedAt as string | undefined,
      };

      return NewsArticleSchema.parse(article);
    });

    return {
      articles,
      total: result.totalDocs,
    };
  } catch {
    // PayloadCMS not installed or error occurred
    console.log("[API] PayloadCMS not available, returning empty news list");
    return {
      articles: [],
      total: 0,
    };
  }
}

/**
 * Get archive counts (year/month breakdown)
 */
export async function POST() {
  try {
    // Generate cache key for archives
    const cacheKey = `${CACHE_KEYS.CONTENT}news:archives`;

    // Check cache first
    const cached =
      await cache.get<Array<{ year: number; month: number; count: number }>>(
        cacheKey,
      );
    if (cached) {
      return NextResponse.json(
        {
          archives: cached,
          cached: true,
        },
        { status: 200 },
      );
    }

    // Fetch archive counts from PayloadCMS
    const archives = await fetchArchivesFromPayload();

    // Cache for 1 hour
    await cache.set(cacheKey, archives, CACHE_TTL.MEDIUM);

    return NextResponse.json(
      {
        archives,
        cached: false,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[API] News archives error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

/**
 * Fetch archive counts from PayloadCMS
 */
async function fetchArchivesFromPayload(): Promise<
  Array<{ year: number; month: number; count: number }>
> {
  try {
    const { getPayload } = await import("payload");
    const config = await import("@/payload.config");
    const payload = await getPayload({ config: config.default });

    // Get all published articles
    const result = await payload.find({
      collection: "news",
      where: {
        status: { equals: "published" },
      },
      limit: 10000, // Get all for counting
      sort: "-publishedAt",
    });

    // Group by year and month
    const archiveMap = new Map<string, number>();

    result.docs.forEach((doc: Record<string, unknown>) => {
      if (doc.publishedAt && typeof doc.publishedAt === "string") {
        const date = new Date(doc.publishedAt);
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const key = `${year}-${month}`;

        archiveMap.set(key, (archiveMap.get(key) || 0) + 1);
      }
    });

    // Convert to array and sort
    const archives = Array.from(archiveMap.entries())
      .map(([key, count]) => {
        const parts = key.split("-").map(Number);
        const year = parts[0] ?? 0;
        const month = parts[1] ?? 0;
        return { year, month, count };
      })
      .filter((a) => a.year > 0 && a.month > 0)
      .sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year;
        return b.month - a.month;
      });

    return archives;
  } catch {
    console.log("[API] PayloadCMS not available, returning empty archives");
    return [];
  }
}
