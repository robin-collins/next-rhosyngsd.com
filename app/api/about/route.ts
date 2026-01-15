import { NextRequest, NextResponse } from "next/server";
import { cache, CACHE_KEYS, CACHE_TTL } from "@/lib/cache";

/**
 * About Pages API Endpoint
 *
 * Features:
 * - Query AboutPages collection from PayloadCMS
 * - Order pages by display order
 * - Cache with ValKey (24 hour TTL - rarely changes)
 * - Returns published pages only for non-authenticated requests
 *
 * Query parameters:
 * - limit: max results (optional, default 20, max 100)
 * - offset: pagination offset (optional, default 0)
 */

interface AboutPage {
  id: string;
  title: string;
  slug: string;
  content: Record<string, unknown>; // Lexical rich text
  author: {
    id: string;
    name: string;
  };
  seo: {
    title?: string;
    description?: string;
  };
  order: number;
  status: "draft" | "published";
  createdAt: string;
  updatedAt: string;
}

interface AboutPagesResponse {
  docs: AboutPage[];
  totalDocs: number;
  limit: number;
  offset: number;
  page: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Parse pagination parameters
    const limit = Math.min(
      parseInt(searchParams.get("limit") || "20", 10),
      100,
    );
    const offset = Math.max(parseInt(searchParams.get("offset") || "0", 10), 0);
    const page = Math.floor(offset / limit) + 1;

    // Generate cache key
    const cacheKey = `${CACHE_KEYS.CONTENT}about:limit:${limit}:offset:${offset}`;

    // Check cache first
    const cached = await cache.get<AboutPagesResponse>(cacheKey);
    if (cached) {
      return NextResponse.json(
        {
          ...cached,
          cached: true,
        },
        { status: 200 },
      );
    }

    // Fetch from PayloadCMS REST API
    const payloadUrl =
      process.env.PAYLOAD_PUBLIC_SERVER_URL || "http://localhost:3000";
    const apiUrl = new URL("/api/about-pages", payloadUrl);

    // Add query parameters
    apiUrl.searchParams.set("limit", limit.toString());
    apiUrl.searchParams.set("page", page.toString());
    apiUrl.searchParams.set("sort", "order"); // Sort by display order
    apiUrl.searchParams.set("where[status][equals]", "published"); // Only published pages

    const response = await fetch(apiUrl.toString(), {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      // Use Next.js fetch cache with revalidation
      next: {
        revalidate: CACHE_TTL.LONG, // 24 hours
      },
    });

    if (!response.ok) {
      throw new Error(
        `PayloadCMS API error: ${response.status} ${response.statusText}`,
      );
    }

    const data: AboutPagesResponse = await response.json();

    // Cache results for 24 hours (static content)
    await cache.set(cacheKey, data, CACHE_TTL.LONG);

    return NextResponse.json(
      {
        ...data,
        cached: false,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[API] About pages error:", error);

    return NextResponse.json(
      {
        error: "Failed to fetch about pages",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

/**
 * Invalidate cache for about pages
 * Can be called from admin webhooks or update handlers
 */
export async function POST(request: NextRequest) {
  try {
    // Simple auth check - require a secret token
    const authHeader = request.headers.get("authorization");
    const expectedToken = process.env.API_SECRET_TOKEN;

    if (!expectedToken || authHeader !== `Bearer ${expectedToken}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Invalidate all about pages caches
    await cache.delPattern(`${CACHE_KEYS.CONTENT}about:*`);

    return NextResponse.json(
      {
        success: true,
        message: "About pages cache invalidated",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[API] About pages cache invalidation error:", error);

    return NextResponse.json(
      { error: "Failed to invalidate cache" },
      { status: 500 },
    );
  }
}
