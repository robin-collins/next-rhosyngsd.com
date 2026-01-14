import { Metadata } from 'next';
import Link from 'next/link';
import { getPayloadHMR } from '@payloadcms/next/utilities';
import config from '@payload-config';
import { FileText, Calendar } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Legal Information',
  description:
    'Legal information and policies for Rhosyn German Shepherds including terms of use, privacy policy, and cookie policy.',
  openGraph: {
    title: 'Legal Information - Rhosyn German Shepherds',
    description:
      'Legal information and policies for Rhosyn German Shepherds including terms of use, privacy policy, and cookie policy.',
    type: 'website',
  },
};

/**
 * Format date for display
 */
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Fetch all legal pages from PayloadCMS
 */
async function getLegalPages() {
  try {
    const payload = await getPayloadHMR({ config });

    const { docs } = await payload.find({
      collection: 'legal-pages',
      sort: 'type',
      limit: 100,
    });

    return docs.map((doc: any) => ({
      id: doc.id,
      slug: doc.slug,
      title: doc.title,
      type: doc.type,
      effectiveDate: doc.effectiveDate,
      updatedAt: doc.updatedAt,
    }));
  } catch (error) {
    console.error('[Legal Index] Error fetching legal pages:', error);
    return [];
  }
}

/**
 * Legal pages index
 * Shows all available legal documents
 */
export default async function LegalIndexPage() {
  const pages = await getLegalPages();

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900">
      {/* Header */}
      <div className="bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
        <div className="container mx-auto px-6 py-8 max-w-4xl">
          <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400 mb-4">
            <Link href="/" className="hover:text-rhosyn-red transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-zinc-900 dark:text-zinc-100">Legal</span>
          </div>

          <h1 className="text-4xl md:text-5xl font-display font-bold text-zinc-900 dark:text-zinc-50 mb-4">
            Legal Information
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            Legal documents and policies governing the use of our website and services.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-6 py-12 max-w-4xl">
        {pages.length > 0 ? (
          <div className="grid gap-6">
            {pages.map((page) => (
              <Link
                key={page.id}
                href={`/legal/${page.slug}`}
                className="block bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg p-6 hover:border-rhosyn-red dark:hover:border-rhosyn-red transition-colors group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <FileText className="w-5 h-5 text-rhosyn-red" />
                      <h2 className="text-xl font-display font-semibold text-zinc-900 dark:text-zinc-50 group-hover:text-rhosyn-red transition-colors">
                        {page.title}
                      </h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-600 dark:text-zinc-400">
                      {page.effectiveDate && (
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-4 h-4" />
                          <span>
                            Effective: <time dateTime={page.effectiveDate}>{formatDate(page.effectiveDate)}</time>
                          </span>
                        </div>
                      )}
                      {page.updatedAt && (
                        <div className="flex items-center gap-1.5">
                          <span>
                            Last Updated: <time dateTime={page.updatedAt}>{formatDate(page.updatedAt)}</time>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                    <span className="inline-block px-3 py-1 text-xs font-medium uppercase tracking-wider bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 rounded-full">
                      {page.type}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg p-12 text-center">
            <FileText className="w-16 h-16 mx-auto mb-4 text-zinc-400" />
            <h2 className="text-xl font-display font-semibold text-zinc-900 dark:text-zinc-50 mb-2">
              No Legal Pages Found
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400">
              Legal pages will appear here once they are added to the CMS.
            </p>
          </div>
        )}

        {/* Contact Section */}
        <div className="mt-12 bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg p-8">
          <h2 className="text-xl font-display font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
            Questions About Our Policies?
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400 mb-6">
            If you have any questions about our legal policies or need clarification on any matter, please don't
            hesitate to reach out to us.
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-6 py-3 bg-rhosyn-red text-white font-semibold rounded-sm hover:bg-rhosyn-crimson transition-colors"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}

/**
 * Enable static generation with revalidation
 * Revalidate every 24 hours to pick up new legal pages
 */
export const revalidate = 86400; // 24 hours
