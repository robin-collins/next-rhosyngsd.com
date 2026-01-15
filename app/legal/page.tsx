import { Metadata } from "next";
import Link from "next/link";
import { getPayloadHMR } from "@payloadcms/next/utilities";
import config from "@payload-config";
import { FileText, Calendar } from "lucide-react";

export const metadata: Metadata = {
  title: "Legal Information",
  description:
    "Legal information and policies for Rhosyn German Shepherds including terms of use, privacy policy, and cookie policy.",
  openGraph: {
    title: "Legal Information - Rhosyn German Shepherds",
    description:
      "Legal information and policies for Rhosyn German Shepherds including terms of use, privacy policy, and cookie policy.",
    type: "website",
  },
};

/**
 * Format date for display
 */
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Fetch all legal pages from PayloadCMS
 */
async function getLegalPages() {
  try {
    const payload = await getPayloadHMR({ config });

    const { docs } = await payload.find({
      collection: "legal-pages",
      sort: "type",
      limit: 100,
    });

    interface LegalPageDoc {
      id: string | number;
      slug: string;
      title: string;
      type: string;
      effectiveDate?: string;
      updatedAt: string;
    }

    return (docs as LegalPageDoc[]).map((doc) => ({
      id: doc.id,
      slug: doc.slug,
      title: doc.title,
      type: doc.type,
      effectiveDate: doc.effectiveDate,
      updatedAt: doc.updatedAt,
    }));
  } catch (error) {
    console.error("[Legal Index] Error fetching legal pages:", error);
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
      <div className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="container mx-auto max-w-4xl px-6 py-8">
          <div className="mb-4 flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
            <Link href="/" className="hover:text-rhosyn-red transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-zinc-900 dark:text-zinc-100">Legal</span>
          </div>

          <h1 className="font-display mb-4 text-4xl font-bold text-zinc-900 md:text-5xl dark:text-zinc-50">
            Legal Information
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            Legal documents and policies governing the use of our website and
            services.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto max-w-4xl px-6 py-12">
        {pages.length > 0 ? (
          <div className="grid gap-6">
            {pages.map((page) => (
              <Link
                key={page.id}
                href={`/legal/${page.slug}`}
                className="hover:border-rhosyn-red dark:hover:border-rhosyn-red group block rounded-lg border border-zinc-200 bg-white p-6 transition-colors dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="mb-2 flex items-center gap-3">
                      <FileText className="text-rhosyn-red h-5 w-5" />
                      <h2 className="font-display group-hover:text-rhosyn-red text-xl font-semibold text-zinc-900 transition-colors dark:text-zinc-50">
                        {page.title}
                      </h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-600 dark:text-zinc-400">
                      {page.effectiveDate && (
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4" />
                          <span>
                            Effective:{" "}
                            <time dateTime={page.effectiveDate}>
                              {formatDate(page.effectiveDate)}
                            </time>
                          </span>
                        </div>
                      )}
                      {page.updatedAt && (
                        <div className="flex items-center gap-1.5">
                          <span>
                            Last Updated:{" "}
                            <time dateTime={page.updatedAt}>
                              {formatDate(page.updatedAt)}
                            </time>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                    <span className="inline-block rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium tracking-wider text-zinc-700 uppercase dark:bg-zinc-900 dark:text-zinc-300">
                      {page.type}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-zinc-200 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-950">
            <FileText className="mx-auto mb-4 h-16 w-16 text-zinc-400" />
            <h2 className="font-display mb-2 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              No Legal Pages Found
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400">
              Legal pages will appear here once they are added to the CMS.
            </p>
          </div>
        )}

        {/* Contact Section */}
        <div className="mt-12 rounded-lg border border-zinc-200 bg-zinc-100 p-8 dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="font-display mb-4 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            Questions About Our Policies?
          </h2>
          <p className="mb-6 text-zinc-600 dark:text-zinc-400">
            If you have any questions about our legal policies or need
            clarification on any matter, please don&apos;t hesitate to reach out to
            us.
          </p>
          <Link
            href="/contact"
            className="bg-rhosyn-red hover:bg-rhosyn-crimson inline-flex items-center gap-2 rounded-sm px-6 py-3 font-semibold text-white transition-colors"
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
