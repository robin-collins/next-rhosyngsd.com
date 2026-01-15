import { NextResponse } from "next/server";
import { getPayloadHMR } from "@payloadcms/next/utilities";
import config from "@payload-config";
import { cache, CACHE_KEYS, CACHE_TTL } from "@/lib/cache";

interface FAQCategory {
  id: string | number;
  name: string;
  slug: string;
  description?: string;
  order: number;
  active: boolean;
}

interface FAQData {
  categories: Array<{
    id: string | number;
    name: string;
    slug: string;
    description?: string;
    order: number;
    entries: Array<{
      id: string | number;
      question: string;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      answer: any; // Lexical rich text JSON structure
      order: number;
    }>;
  }>;
}

const CACHE_KEY = `${CACHE_KEYS.CONTENT}faq`;

/**
 * GET /api/faq
 * Fetch FAQ categories and entries from PayloadCMS
 * Results are cached for 1 hour with ValKey
 */
export async function GET() {
  try {
    // Try to get from cache first
    const cached = await cache.get<FAQData>(CACHE_KEY);
    if (cached) {
      return NextResponse.json(cached, {
        headers: {
          "X-Cache": "HIT",
        },
      });
    }

    // Get PayloadCMS instance
    const payload = await getPayloadHMR({ config });

    // Fetch all active FAQ categories
    const categoriesResult = await payload.find({
      collection: "faq-categories",
      where: {
        active: {
          equals: true,
        },
      },
      sort: "order",
      limit: 100,
    });

    // Fetch all active FAQ entries
    const entriesResult = await payload.find({
      collection: "faq-entries",
      where: {
        active: {
          equals: true,
        },
      },
      sort: "order",
      limit: 500,
    });

    // Group entries by category
    const faqData: FAQData = {

      categories: categoriesResult.docs
        .map((category: Record<string, unknown>) => {
          const categoryEntries = entriesResult.docs
            .filter((entry: Record<string, unknown>) => {
              // Handle both relationship ID and populated object
              const categoryId =
                typeof entry.category === "object"
                  ? (entry.category as FAQCategory).id
                  : entry.category;
              return categoryId === category.id;
            })
            .map((entry: Record<string, unknown>) => ({
              id: entry.id as string | number,
              question: entry.question as string,
              answer: entry.answer,
              order: entry.order as number,
            }))
            .sort((a, b) => a.order - b.order);

          return {
            id: category.id as string | number,
            name: category.name as string,
            slug: category.slug as string,
            description: category.description as string | undefined,
            order: category.order as number,
            entries: categoryEntries,
          };

        })
        .sort((a, b) => a.order - b.order),
    };

    // Store in cache for 1 hour
    await cache.set(CACHE_KEY, faqData, CACHE_TTL.MEDIUM);

    return NextResponse.json(faqData, {
      headers: {
        "X-Cache": "MISS",
      },
    });
  } catch (error) {
    console.error("FAQ API error:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch FAQ data",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
