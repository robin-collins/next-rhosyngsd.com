import { NextResponse } from 'next/server';
import { getPayloadHMR } from '@payloadcms/next/utilities';
import config from '@payload-config';
import { cache, CACHE_KEYS, CACHE_TTL } from '@/lib/cache';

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
          'X-Cache': 'HIT',
        },
      });
    }

    // Get PayloadCMS instance
    const payload = await getPayloadHMR({ config });

    // Fetch all active FAQ categories
    const categoriesResult = await payload.find({
      collection: 'faq-categories',
      where: {
        active: {
          equals: true,
        },
      },
      sort: 'order',
      limit: 100,
    });

    // Fetch all active FAQ entries
    const entriesResult = await payload.find({
      collection: 'faq-entries',
      where: {
        active: {
          equals: true,
        },
      },
      sort: 'order',
      limit: 500,
    });

    // Group entries by category
    const faqData: FAQData = {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      categories: categoriesResult.docs.map((category: any) => {
        const categoryEntries = entriesResult.docs
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .filter((entry: any) => {
            // Handle both relationship ID and populated object
            const categoryId =
              typeof entry.category === 'object'
                ? (entry.category as FAQCategory).id
                : entry.category;
            return categoryId === category.id;
          })
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .map((entry: any) => ({
            id: entry.id,
            question: entry.question,
            answer: entry.answer,
            order: entry.order,
          }))
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .sort((a: any, b: any) => a.order - b.order);

        return {
          id: category.id,
          name: category.name,
          slug: category.slug,
          description: category.description,
          order: category.order,
          entries: categoryEntries,
        };
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      }).sort((a: any, b: any) => a.order - b.order),
    };

    // Store in cache for 1 hour
    await cache.set(CACHE_KEY, faqData, CACHE_TTL.MEDIUM);

    return NextResponse.json(faqData, {
      headers: {
        'X-Cache': 'MISS',
      },
    });
  } catch (error) {
    console.error('FAQ API error:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch FAQ data',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
