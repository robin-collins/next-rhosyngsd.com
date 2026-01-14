'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { FileText, Calendar, Clock } from 'lucide-react';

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
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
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
      <div className="bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
        <div className="container mx-auto px-6 py-8 max-w-4xl">
          <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400 mb-4">
            <Link
              href="/"
              className="hover:text-rhosyn-red transition-colors"
            >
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

          <h1 className="text-4xl md:text-5xl font-display font-bold text-zinc-900 dark:text-zinc-50 mb-6">
            {title}
          </h1>

          {/* Metadata */}
          <div className="flex flex-wrap items-center gap-6 text-sm text-zinc-600 dark:text-zinc-400">
            {effectiveDate && (
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>
                  Effective: <time dateTime={effectiveDate}>{formatDate(effectiveDate)}</time>
                </span>
              </div>
            )}
            {lastUpdated && (
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>
                  Last Updated: <time dateTime={lastUpdated}>{formatDate(lastUpdated)}</time>
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-6 py-12 max-w-4xl">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Table of Contents (if provided) */}
          {tableOfContents && tableOfContents.length > 0 && (
            <aside className="lg:w-64 flex-shrink-0">
              <div className="sticky top-8">
                <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <FileText className="w-5 h-5 text-rhosyn-red" />
                    <h2 className="font-display font-semibold text-zinc-900 dark:text-zinc-50">
                      Table of Contents
                    </h2>
                  </div>
                  <nav>
                    <ul className="space-y-2">
                      {tableOfContents.map((item) => (
                        <li
                          key={item.id}
                          style={{ paddingLeft: `${(item.level - 1) * 0.75}rem` }}
                        >
                          <a
                            href={`#${item.id}`}
                            className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-rhosyn-red dark:hover:text-rhosyn-red transition-colors block py-1"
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
          <article className="flex-1 min-w-0">
            <div className="prose prose-zinc dark:prose-invert max-w-none">
              {children}
            </div>
          </article>
        </div>
      </div>

      {/* Footer Notice */}
      <div className="bg-zinc-100 dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800">
        <div className="container mx-auto px-6 py-8 max-w-4xl">
          <p className="text-sm text-zinc-600 dark:text-zinc-400 text-center">
            If you have any questions about this policy, please{' '}
            <Link
              href="/contact"
              className="text-rhosyn-red hover:underline"
            >
              contact us
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
