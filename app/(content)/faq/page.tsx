import type { Metadata } from 'next';
import { FAQAccordion } from '@/components/faq';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions - Rhosyn German Shepherds',
  description:
    'Find answers to common questions about German Shepherds, breeding, health, training, and our kennel practices at Rhosyn German Shepherds.',
};

// Revalidate every hour (3600 seconds)
export const revalidate = 3600;

interface FAQEntry {
  id: string | number;
  question: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  answer: any; // Lexical rich text JSON structure
  order: number;
}

interface FAQCategory {
  id: string | number;
  name: string;
  slug: string;
  description?: string;
  order: number;
  entries: FAQEntry[];
}

interface FAQData {
  categories: FAQCategory[];
}

async function getFAQData(): Promise<FAQData | null> {
  try {
    const baseUrl =
      process.env.NEXT_PUBLIC_SITE_URL ||
      process.env.PAYLOAD_PUBLIC_SERVER_URL ||
      'http://localhost:3000';

    const response = await fetch(`${baseUrl}/api/faq`, {
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!response.ok) {
      console.error('Failed to fetch FAQ data:', response.statusText);
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching FAQ data:', error);
    return null;
  }
}

export default async function FAQPage() {
  const faqData = await getFAQData();

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-16 dark:bg-zinc-900 sm:px-8">
      <div className="mx-auto max-w-4xl">
        {/* Hero Section */}
        <div className="mb-12 text-center">
          <h1 className="mb-4 text-4xl font-bold text-zinc-900 dark:text-zinc-50 sm:text-5xl">
            Frequently Asked Questions
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
            Common questions about German Shepherds, breeding, health, training,
            and our kennel practices at Rhosyn German Shepherds.
          </p>
        </div>

        {/* Quick Navigation (Categories) */}
        {faqData && faqData.categories.length > 1 && (
          <div className="mb-8 rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Jump to Category
            </h2>
            <div className="flex flex-wrap gap-2">
              {faqData.categories.map((category) => (
                <a
                  key={category.id}
                  href={`#category-${category.slug}`}
                  className="inline-flex items-center rounded-md bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                >
                  {category.name}
                  {category.entries.length > 0 && (
                    <span className="ml-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                      ({category.entries.length})
                    </span>
                  )}
                </a>
              ))}
            </div>
          </div>
        )}

        {/* FAQ Accordion */}
        {faqData ? (
          <FAQAccordion categories={faqData.categories} />
        ) : (
          <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-zinc-600 dark:text-zinc-400">
              FAQ content is currently unavailable. Please check back later.
            </p>
          </div>
        )}

        {/* Contact Section */}
        <div className="mt-12 rounded-lg border border-zinc-200 bg-white p-6 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="mb-2 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            Still have questions?
          </h2>
          <p className="mb-4 text-zinc-600 dark:text-zinc-400">
            If you couldn&apos;t find the answer you were looking for, feel free to
            contact us directly.
          </p>
          <a
            href="/contact"
            className="inline-flex items-center justify-center rounded-md bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Contact Us
          </a>
        </div>
      </div>
    </div>
  );
}
