"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { FileText, Calendar, Clock } from "lucide-react";

interface TableOfContentsItem {
  id: string;
  text: string;
  level: number;
}

interface LegalPageLayoutProps {
  title: string;
  effectiveDate?: string | null;
  lastUpdated?: string | null;
  children: ReactNode;
  tableOfContents?: TableOfContentsItem[];
}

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
 * Legal page layout component with consistent styling
 * Provides header, dates, optional table of contents, and content area
 */
export default function LegalPageLayout({
  title,
  effectiveDate,
  lastUpdated,
  children,
  tableOfContents,
}: LegalPageLayoutProps) {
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
            <Link
              href="/legal"
              className="hover:text-rhosyn-red transition-colors"
            >
              Legal
            </Link>
            <span>/</span>
            <span className="text-zinc-900 dark:text-zinc-100">{title}</span>
          </div>

          <h1 className="font-display mb-6 text-4xl font-bold text-zinc-900 md:text-5xl dark:text-zinc-50">
            {title}
          </h1>

          {/* Metadata */}
          <div className="flex flex-wrap items-center gap-6 text-sm text-zinc-600 dark:text-zinc-400">
            {effectiveDate && (
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>
                  Effective:{" "}
                  <time dateTime={effectiveDate}>
                    {formatDate(effectiveDate)}
                  </time>
                </span>
              </div>
            )}
            {lastUpdated && (
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>
                  Last Updated:{" "}
                  <time dateTime={lastUpdated}>{formatDate(lastUpdated)}</time>
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto max-w-4xl px-6 py-12">
        <div className="flex flex-col gap-12 lg:flex-row">
          {/* Table of Contents (if provided) */}
          {tableOfContents && tableOfContents.length > 0 && (
            <aside className="flex-shrink-0 lg:w-64">
              <div className="sticky top-8">
                <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
                  <div className="mb-4 flex items-center gap-2">
                    <FileText className="text-rhosyn-red h-5 w-5" />
                    <h2 className="font-display font-semibold text-zinc-900 dark:text-zinc-50">
                      Table of Contents
                    </h2>
                  </div>
                  <nav>
                    <ul className="space-y-2">
                      {tableOfContents.map((item) => (
                        <li
                          key={item.id}
                          style={{
                            paddingLeft: `${(item.level - 1) * 0.75}rem`,
                          }}
                        >
                          <a
                            href={`#${item.id}`}
                            className="hover:text-rhosyn-red dark:hover:text-rhosyn-red block py-1 text-sm text-zinc-600 transition-colors dark:text-zinc-400"
                          >
                            {item.text}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </div>
              </div>
            </aside>
          )}

          {/* Main Content */}
          <article className="min-w-0 flex-1">
            <div className="prose prose-zinc dark:prose-invert max-w-none">
              {children}
            </div>
          </article>
        </div>
      </div>

      {/* Footer Notice */}
      <div className="border-t border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="container mx-auto max-w-4xl px-6 py-8">
          <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
            If you have any questions about this policy, please{" "}
            <Link href="/contact" className="text-rhosyn-red hover:underline">
              contact us
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
