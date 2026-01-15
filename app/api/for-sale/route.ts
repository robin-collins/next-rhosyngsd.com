import { NextRequest, NextResponse } from "next/server";
import { cache, CACHE_TTL, CACHE_KEYS } from "@/lib/cache";
import { getPayloadHMR } from "@payloadcms/next/utilities";
import config from "@payload-config";

/**
 * Cache key for for-sale listings
 */
function forSaleKey(category?: string): string {
  return `${CACHE_KEYS.CONTENT}for-sale:${category || "all"}`;
}

/**
 * Calculate age category from date of birth
 */
function getAgeCategory(
  dateOfBirth: string | null,
): "puppy" | "young" | "adult" | "unknown" {
  if (!dateOfBirth) return "unknown";

  const dob = new Date(dateOfBirth);
  const now = new Date();
  const months =
    (now.getFullYear() - dob.getFullYear()) * 12 +
    now.getMonth() -
    dob.getMonth();

  if (months <= 6) return "puppy";
  if (months <= 24) return "young"; // Up to 2 years
  return "adult";
}

/**
 * GET /api/for-sale
 * Fetch available for-sale listings from PayloadCMS
 *
 * Query params:
 * - category: 'puppy' | 'young' | 'adult' | 'all' (default: 'all')
 * - status: 'available' | 'reserved' | 'sold' (default: 'available')
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get("category") || "all";
    const status = searchParams.get("status") || "available";

    // Try to get from cache first
    const cacheKey = forSaleKey(`${category}-${status}`);
    const cached = await cache.get<Record<string, unknown>>(cacheKey);

    if (cached) {
      return NextResponse.json(cached);
    }

    // Get PayloadCMS instance
    const payload = await getPayloadHMR({ config });

    // Build query filter
    const where: Record<string, unknown> = {};

    // Filter by status (only show available to public by default)
    if (status === "available") {
      where.status = { equals: "available" };
    } else if (status === "reserved" || status === "sold") {
      where.status = { equals: status };
    }

    // Fetch all matching listings from PayloadCMS
    const { docs } = await payload.find({
      collection: "for-sale",
       
      where: where as Parameters<typeof payload.find>[0]["where"],
      sort: "-publishedAt",
      limit: 100,
    });

    // Transform and categorize listings
    const listings = docs.map((doc: Record<string, unknown>) => {
      // Extract image URLs from media relations
      const images = Array.isArray(doc.images)
        ? doc.images
            .map((img: unknown) => {
              if (typeof img === "object" && img !== null && "id" in img) {
                const imgObj = img as { id: string | number; url?: string; filename?: string; alt?: string };
                return {
                  id: imgObj.id,
                  url: imgObj.url || `/api/media/${imgObj.filename || ""}`,
                  alt: imgObj.alt || doc.title,
                };
              }
              return null;
            })
            .filter(Boolean)
        : [];

      // Extract plain text from rich text description
      let descriptionText = "";
      if (doc.description) {
        if (typeof doc.description === "string") {
          descriptionText = doc.description;
        } else if (
          typeof doc.description === "object" &&
          doc.description !== null &&
          "root" in doc.description
        ) {
          const descObj = doc.description as {
            root?: { children?: unknown[] };
          };
          if (descObj.root?.children) {
            // Lexical editor format - extract text from nodes
            descriptionText = descObj.root.children
              .map((node: unknown) => {
                if (
                  node &&
                  typeof node === "object" &&
                  "type" in node &&
                  node.type === "paragraph" &&
                  "children" in node
                ) {
                  const nodeObj = node as { children?: unknown[] };
                  if (nodeObj.children) {
                    return nodeObj.children
                      .map((child: unknown) =>
                        child && typeof child === "object" && "text" in child
                          ? (child as { text?: string }).text || ""
                          : "",
                      )
                      .join("");
                  }
                }
                return "";
              })
              .join(" ");
          }
        }
      }

      const dateOfBirth = doc.dateOfBirth && typeof doc.dateOfBirth === "string" ? doc.dateOfBirth : null;

      return {
        id: doc.id,
        slug: doc.slug,
        title: doc.title,
        description: descriptionText,
        price: doc.price || null,
        status: doc.status,
        sex: doc.sex || null,
        dateOfBirth,
        ageCategory: getAgeCategory(dateOfBirth),
        images,
        sireLink: doc.sireLink || null,
        damLink: doc.damLink || null,
        publishedAt: doc.publishedAt || doc.createdAt,
      };
    });

    // Filter by age category if specified
    let filteredListings = listings;
    if (category !== "all") {
      filteredListings = listings.filter(
        (listing: Record<string, unknown>) => listing.ageCategory === category,
      );
    }

    // Categorize listings by age
    const categorized = {
      all: filteredListings,
      puppies: listings.filter((l: Record<string, unknown>) => l.ageCategory === "puppy"),
      young: listings.filter((l: Record<string, unknown>) => l.ageCategory === "young"),
      adults: listings.filter((l: Record<string, unknown>) => l.ageCategory === "adult"),
      counts: {
        all: filteredListings.length,
        puppies: listings.filter((l: Record<string, unknown>) => l.ageCategory === "puppy").length,
        young: listings.filter((l: Record<string, unknown>) => l.ageCategory === "young").length,
        adults: listings.filter((l: Record<string, unknown>) => l.ageCategory === "adult").length,
      },
    };

    const response = {
      listings: category === "all" ? filteredListings : filteredListings,
      categorized,
      category,
      status,
    };

    // Cache for 30 minutes (frequently updated)
    await cache.set(cacheKey, response, CACHE_TTL.SHORT * 6); // 30 minutes

    return NextResponse.json(response);
  } catch (error) {
    console.error("[API] Error fetching for-sale listings:", error);

    // If PayloadCMS isn't set up yet, return a helpful error
    if (error instanceof Error && error.message.includes("getPayloadHMR")) {
      return NextResponse.json(
        {
          error: "PayloadCMS not configured",
          message:
            "PayloadCMS packages need to be installed. Run: pnpm add payload @payloadcms/next @payloadcms/richtext-lexical @payloadcms/db-postgres",
          listings: [],
          categorized: {
            all: [],
            puppies: [],
            young: [],
            adults: [],
            counts: { all: 0, puppies: 0, young: 0, adults: 0 },
          },
        },
        { status: 503 },
      );
    }

    return NextResponse.json(
      {
        error: "Failed to fetch for-sale listings",
        message: error instanceof Error ? error.message : "Unknown error",
        listings: [],
        categorized: {
          all: [],
          puppies: [],
          young: [],
          adults: [],
          counts: { all: 0, puppies: 0, young: 0, adults: 0 },
        },
      },
      { status: 500 },
    );
  }
}
