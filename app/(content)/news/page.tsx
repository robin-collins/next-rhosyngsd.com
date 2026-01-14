import type { Metadata } from 'next';
import { NewsCard, type NewsArticle } from '@/components/news/NewsCard';
import { ArchiveSidebar } from '@/components/news/ArchiveSidebar';

export const metadata: Metadata = {
  title: 'News & Announcements - Rhosyn German Shepherds',
  description:
    'Latest news, announcements, and updates from Rhosyn German Shepherds. Full historical archive since 2002.',
};

interface NewsPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function NewsPage({ searchParams }: NewsPageProps) {
  const params = await searchParams;
  const page = parseInt((params.page as string) || '1', 10);
  const year = params.year as string | undefined;
  const month = params.month as string | undefined;

  const limit = 10;
  const offset = (page - 1) * limit;

  // Fetch news articles
  const newsData = await fetchNews({ limit, offset, year, month });

  // Fetch archive data
  const archiveData = await fetchArchives();

  const totalPages = Math.ceil(newsData.total / limit);
  const hasMore = page < totalPages;

  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-16 dark:bg-zinc-900 sm:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="mb-4 font-display text-4xl font-bold text-zinc-900 dark:text-zinc-50 sm:text-5xl">
            News & Announcements
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            {year && month
              ? `Archives for ${getMonthName(parseInt(month))} ${year}`
              : year
                ? `Archives for ${year}`
                : 'Latest updates and news from our kennel'}
          </p>
        </div>

        {/* Main Content Grid */}
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          {/* News List */}
          <div>
            {newsData.articles.length > 0 ? (
              <>
                <div className="space-y-8">
                  {newsData.articles.map((article: NewsArticle, index: number) => (
                    <NewsCard
                      key={article.id}
                      article={article}
                      priority={index < 2}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-12 flex items-center justify-center gap-2">
                    {/* Previous Button */}
                    {page > 1 && (
                      <a
                        href={buildPageUrl(page - 1, year, month)}
                        className="
                          px-4 py-2 rounded-md border border-soft-gray
                          bg-warm-white text-text-primary
                          hover:bg-zinc-100 transition-colors duration-200
                        "
                      >
                        Previous
                      </a>
                    )}

                    {/* Page Numbers */}
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter((p) => {
                        // Show first, last, current, and adjacent pages
                        return (
                          p === 1 ||
                          p === totalPages ||
                          Math.abs(p - page) <= 1
                        );
                      })
                      .map((p, index, array) => {
                        // Show ellipsis for gaps
                        const prevPage = array[index - 1];
                        const showEllipsis = prevPage && p - prevPage > 1;

                        return (
                          <div key={p} className="flex items-center gap-2">
                            {showEllipsis && (
                              <span className="px-2 text-text-muted">...</span>
                            )}
                            <a
                              href={buildPageUrl(p, year, month)}
                              className={`
                                px-4 py-2 rounded-md border transition-colors duration-200
                                ${
                                  p === page
                                    ? 'border-rhosyn-red bg-rhosyn-red text-white'
                                    : 'border-soft-gray bg-warm-white text-text-primary hover:bg-zinc-100'
                                }
                              `}
                            >
                              {p}
                            </a>
                          </div>
                        );
                      })}

                    {/* Next Button */}
                    {hasMore && (
                      <a
                        href={buildPageUrl(page + 1, year, month)}
                        className="
                          px-4 py-2 rounded-md border border-soft-gray
                          bg-warm-white text-text-primary
                          hover:bg-zinc-100 transition-colors duration-200
                        "
                      >
                        Next
                      </a>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-950">
                <svg
                  className="mx-auto mb-4 h-12 w-12 text-zinc-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
                  />
                </svg>
                <p className="text-zinc-600 dark:text-zinc-400">
                  No news articles found
                  {year || month ? ' for this period' : ''}.
                </p>
                {(year || month) && (
                  <a
                    href="/news"
                    className="mt-4 inline-block text-rhosyn-red hover:underline"
                  >
                    View all news
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Archive Sidebar */}
          <aside className="lg:sticky lg:top-8 lg:self-start">
            <ArchiveSidebar archives={archiveData} />
          </aside>
        </div>
      </div>
    </div>
  );
}

/**
 * Fetch news articles from API
 */
async function fetchNews({
  limit,
  offset,
  year,
  month,
}: {
  limit: number;
  offset: number;
  year?: string;
  month?: string;
}) {
  try {
    const baseUrl =
      process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
    const params = new URLSearchParams({
      limit: limit.toString(),
      offset: offset.toString(),
    });

    if (year) params.append('year', year);
    if (month) params.append('month', month);

    const response = await fetch(`${baseUrl}/api/news?${params.toString()}`, {
      cache: 'no-store', // Always fetch fresh data for now
    });

    if (!response.ok) {
      throw new Error('Failed to fetch news');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching news:', error);
    return {
      articles: [],
      total: 0,
      limit,
      offset,
      hasMore: false,
      cached: false,
    };
  }
}

/**
 * Fetch archive data from API
 */
async function fetchArchives() {
  try {
    const baseUrl =
      process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
    const response = await fetch(`${baseUrl}/api/news`, {
      method: 'POST',
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch archives');
    }

    const data = await response.json();
    return data.archives || [];
  } catch (error) {
    console.error('Error fetching archives:', error);
    return [];
  }
}

/**
 * Build page URL with filters
 */
function buildPageUrl(
  page: number,
  year?: string,
  month?: string
): string {
  const params = new URLSearchParams();

  if (page > 1) params.append('page', page.toString());
  if (year) params.append('year', year);
  if (month) params.append('month', month);

  const queryString = params.toString();
  return `/news${queryString ? `?${queryString}` : ''}`;
}

/**
 * Get month name from number
 */
function getMonthName(month: number): string {
  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  return months[month - 1] || '';
}
