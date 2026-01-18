import { NextRequest, NextResponse } from "next/server";
import { cache, CACHE_TTL, CACHE_KEYS } from "@/lib/cache";
import { getPayload } from "payload";
import config from "@payload-config";

/**
 * Cache key for latest news
 */
function latestNewsKey(limit: number): string {
  return `${CACHE_KEYS.CONTENT}latest-news:${limit}`;
}

/**
 * Format news item for API response
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function formatNewsItem(doc: any) {
  // Type guard for featured image
  const featuredImage =
    doc.featuredImage &&
    typeof doc.featuredImage === "object" &&
    doc.featuredImage !== null
      ? (doc.featuredImage as {
          id?: string | number;
          url?: string;
          filename?: string;
          alt?: string;
          width?: number;
          height?: number;
        })
      : null;

  // Type guard for author
  const author =
    doc.author && typeof doc.author === "object" && doc.author !== null
      ? (doc.author as { id?: string | number; name?: string })
      : null;

  return {
    id: doc.id,
    title: doc.title,
    slug: doc.slug,
    excerpt: doc.excerpt || null,
    publishedAt: doc.publishedAt,
    featuredImage: featuredImage
      ? {
          id: featuredImage.id,
          url:
            featuredImage.url || `/api/media/${featuredImage.filename || ""}`,
          alt: featuredImage.alt || doc.title,
          width: featuredImage.width,
          height: featuredImage.height,
        }
      : null,
    author: author
      ? {
          id: author.id,
          name: author.name || "Rhosyn Team",
        }
      : null,
  };
}

/**
 * GET /api/latest-news
 * Fetch latest published news items from PayloadCMS
 *
 * Query params:
 * - limit: number of items to return (default: 3, max: 10)
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = Math.min(
      Math.max(1, parseInt(searchParams.get("limit") || "3", 10)),
      10,
    );

    // Try to get from cache first
    const cacheKey = latestNewsKey(limit);
    const cached = await cache.get<Record<string, unknown>>(cacheKey);

    if (cached) {
      return NextResponse.json({
        ...cached,
        cached: true,
      });
    }

    // Get PayloadCMS instance
    const payload = await getPayload({ config });

    // Fetch latest published news from PayloadCMS
    const { docs, totalDocs } = await payload.find({
      collection: "news",
      where: {
        status: {
          equals: "published",
        },
      },
      sort: "-publishedAt",
      limit,
      depth: 2, // Include author and featured image relations
    });

    // Transform news items
    const news = docs.map(formatNewsItem);

    // Prepare response
    const response = {
      news,
      total: totalDocs,
      limit,
    };

    // Cache results for 1 hour
    await cache.set(cacheKey, response, CACHE_TTL.MEDIUM);

    return NextResponse.json({
      ...response,
      cached: false,
    });
  } catch (error) {
    console.error("[API] Latest news error:", error);

    // Provide helpful error message if PayloadCMS is not configured
    if (error instanceof Error && error.message.includes("getPayloadHMR")) {
      return NextResponse.json(
        {
          error: "PayloadCMS not configured",
          message:
            "PayloadCMS instance could not be initialized. Please check your configuration.",
        },
        { status: 503 },
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
