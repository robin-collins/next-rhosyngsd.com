import { NextRequest, NextResponse } from "next/server";
import { cache, CACHE_TTL, CACHE_KEYS } from "@/lib/cache";
import { getPayloadHMR } from "@payloadcms/next/utilities";
import config from "@payload-config";

/**
 * Cache key for articles
 */
function articlesKey(category?: string): string {
  return `${CACHE_KEYS.CONTENT}articles:${category || "all"}`;
}

/**
 * Extract plain text from Lexical rich text content
 */
function extractTextFromLexical(content: any): string {
  if (!content) return "";

  if (typeof content === "string") {
    return content;
  }

  if (content.root?.children) {
    return content.root.children
      .map((node: any) => {
        if (node.children) {
          return node.children.map((child: any) => child.text || "").join("");
        }
        return "";
      })
      .join(" ")
      .substring(0, 200);
  }

  return "";
}

/**
 * GET /api/articles
 * Fetch published articles from PayloadCMS
 *
 * Query params:
 * - category: 'health' | 'standards' | 'dentition' | 'general' | 'all' (default: 'all')
 * - limit: number (default: 50)
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get("category") || "all";
    const limit = parseInt(searchParams.get("limit") || "50", 10);

    // Try to get from cache first (24 hour TTL as specified in requirements)
    const cacheKey = articlesKey(category);
    const cached = await cache.get<any>(cacheKey);

    if (cached) {
      return NextResponse.json(cached);
    }

    // Get PayloadCMS instance
    const payload = await getPayloadHMR({ config });

    // Build query filter
    const where: any = {
      status: { equals: "published" },
    };

    // Filter by category if specified
    if (category !== "all") {
      where.category = { equals: category };
    }

    // Fetch published articles from PayloadCMS
    const { docs, totalDocs } = await payload.find({
      collection: "articles",
      where,
      sort: "-publishedAt",
      limit,
    });

    // Transform articles
    const articles = docs.map((doc: any) => {
      // Extract featured image URL
      let featuredImageUrl = null;
      if (doc.featuredImage) {
        if (
          typeof doc.featuredImage === "object" &&
          doc.featuredImage !== null
        ) {
          featuredImageUrl =
            doc.featuredImage.url || `/api/media/${doc.featuredImage.filename}`;
        }
      }

      // Extract author name
      let authorName = "Unknown";
      if (doc.author) {
        if (typeof doc.author === "object" && doc.author !== null) {
          authorName = doc.author.name || doc.author.email || "Unknown";
        }
      }

      // Extract excerpt or generate from content
      let excerpt = doc.excerpt || "";
      if (!excerpt && doc.content) {
        excerpt = extractTextFromLexical(doc.content);
      }

      return {
        id: doc.id,
        slug: doc.slug,
        title: doc.title,
        excerpt,
        category: doc.category,
        featuredImage: featuredImageUrl
          ? {
              url: featuredImageUrl,
              alt: doc.title,
            }
          : null,
        author: authorName,
        publishedAt: doc.publishedAt || doc.createdAt,
        seo: doc.seo || null,
      };
    });

    // Group articles by category
    const byCategory = {
      health: articles.filter((a: any) => a.category === "health"),
      standards: articles.filter((a: any) => a.category === "standards"),
      dentition: articles.filter((a: any) => a.category === "dentition"),
      general: articles.filter((a: any) => a.category === "general"),
    };

    const response = {
      articles: category === "all" ? articles : articles,
      byCategory,
      counts: {
        all: articles.length,
        health: byCategory.health.length,
        standards: byCategory.standards.length,
        dentition: byCategory.dentition.length,
        general: byCategory.general.length,
      },
      total: totalDocs,
      category,
    };

    // Cache for 24 hours (as specified in requirements)
    await cache.set(cacheKey, response, CACHE_TTL.LONG);

    return NextResponse.json(response);
  } catch (error) {
    console.error("[API] Error fetching articles:", error);

    // If PayloadCMS isn't set up yet, return a helpful error
    if (error instanceof Error && error.message.includes("getPayloadHMR")) {
      return NextResponse.json(
        {
          error: "PayloadCMS not configured",
          message:
            "PayloadCMS packages need to be installed. Run: pnpm add payload @payloadcms/next @payloadcms/richtext-lexical @payloadcms/db-postgres",
          articles: [],
          byCategory: {
            health: [],
            standards: [],
            dentition: [],
            general: [],
          },
          counts: {
            all: 0,
            health: 0,
            standards: 0,
            dentition: 0,
            general: 0,
          },
        },
        { status: 503 },
      );
    }

    return NextResponse.json(
      {
        error: "Failed to fetch articles",
        message: error instanceof Error ? error.message : "Unknown error",
        articles: [],
        byCategory: {
          health: [],
          standards: [],
          dentition: [],
          general: [],
        },
        counts: {
          all: 0,
          health: 0,
          standards: 0,
          dentition: 0,
          general: 0,
        },
      },
      { status: 500 },
    );
  }
}
