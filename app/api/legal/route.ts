import { NextRequest, NextResponse } from "next/server";
import { cache, CACHE_TTL, CACHE_KEYS } from "@/lib/cache";
import { getPayloadHMR } from "@payloadcms/next/utilities";
import config from "@payload-config";

/**
 * Cache key for legal pages
 */
function legalPageKey(slug?: string): string {
  return `${CACHE_KEYS.CONTENT}legal:${slug || "all"}`;
}

/**
 * GET /api/legal
 * Fetch legal pages from PayloadCMS
 *
 * Query params:
 * - slug: Specific legal page slug (optional)
 * - type: Legal page type - 'terms' | 'privacy' | 'cookies' (optional)
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const slug = searchParams.get("slug");
    const type = searchParams.get("type");

    // Build cache key
    const cacheKey = legalPageKey(slug || type || "all");

    // Try to get from cache first
    const cached = await cache.get<Record<string, unknown>>(cacheKey);
    if (cached) {
      return NextResponse.json(cached);
    }

    // Get PayloadCMS instance
    const payload = await getPayloadHMR({ config });

    // Build query filter
    const where: Record<string, unknown> = {};

    // Filter by slug or type
    if (slug) {
      where.slug = { equals: slug };
    } else if (type) {
      where.type = { equals: type };
    }

    // Fetch legal pages from PayloadCMS
    const { docs } = await payload.find({
      collection: "legal-pages",
       
      where: where as Parameters<typeof payload.find>[0]["where"],
      sort: "-updatedAt",
      limit: slug ? 1 : 100,
    });

    // If requesting a specific slug and not found, return 404
    if (slug && docs.length === 0) {
      return NextResponse.json(
        {
          error: "Legal page not found",
          message: `No legal page found with slug: ${slug}`,
        },
        { status: 404 },
      );
    }

    // Transform the documents
    const pages = docs.map((doc: Record<string, unknown>) => {
      const seo =
        doc.seo && typeof doc.seo === "object" && doc.seo !== null
          ? (doc.seo as { title?: string; description?: string })
          : null;

      return {
        id: doc.id,
        slug: doc.slug,
        title: doc.title,
        type: doc.type,
        content: doc.content,
        effectiveDate: doc.effectiveDate,
        updatedAt: doc.updatedAt,
        createdAt: doc.createdAt,
        seo: {
          title: seo?.title || doc.title,
          description: seo?.description || null,
        },
      };
    });

    // Return single page if slug specified, otherwise return all pages
    const response = slug ? pages[0] : { pages };

    // Cache indefinitely (legal content rarely changes)
    // Use a very long TTL - legal pages rarely change
    await cache.set(cacheKey, response, CACHE_TTL.WEEK * 4); // 28 days

    return NextResponse.json(response);
  } catch (error) {
    console.error("[API] Error fetching legal pages:", error);

    // If PayloadCMS isn't set up yet, return a helpful error
    if (error instanceof Error && error.message.includes("getPayloadHMR")) {
      return NextResponse.json(
        {
          error: "PayloadCMS not configured",
          message:
            "PayloadCMS packages need to be installed. Run: pnpm add payload @payloadcms/next @payloadcms/richtext-lexical @payloadcms/db-postgres",
        },
        { status: 503 },
      );
    }

    return NextResponse.json(
      {
        error: "Failed to fetch legal pages",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
