import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import Script from 'next/script';
import { NewsCard, type NewsArticle } from '@/components/news/NewsCard';

interface NewsArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: NewsArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await fetchArticle(slug);

  if (!article) {
    return {
      title: 'Article Not Found',
    };
  }

  const metaTitle = article.seo?.title || article.title;
  const metaDescription = article.seo?.description || article.excerpt || '';
  const authorName = article.author?.name || 'Rhosyn German Shepherds';
  const featuredImageUrl = article.featuredImage?.url;

  return {
    title: metaTitle,
    description: metaDescription,
    authors: [{ name: authorName }],
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      type: 'article',
      publishedTime: article.publishedAt,
      authors: [authorName],
      images: featuredImageUrl
        ? [
            {
              url: featuredImageUrl,
              alt: article.featuredImage?.alt || article.title,
            },
          ]
        : undefined,
      url: `https://rhosyngsd.com/news/${slug}`,
    },
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: metaDescription,
      images: featuredImageUrl ? [featuredImageUrl] : undefined,
    },
  };
}

export default async function NewsArticlePage({
  params,
}: NewsArticlePageProps) {
  const { slug } = await params;
  const article = await fetchArticle(slug);

  if (!article) {
    notFound();
  }

  const relatedArticles = await fetchRelatedArticles(article.id);

  const publishDate = new Date(article.publishedAt);
  const formattedDate = publishDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Article structured data
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.excerpt || '',
    image: article.featuredImage?.url || undefined,
    author: {
      "@type": "Person",
      name: article.author?.name || 'Rhosyn German Shepherds',
    },
    publisher: {
      "@type": "Organization",
      name: "Rhosyn German Shepherds",
      logo: {
        "@type": "ImageObject",
        url: "https://rhosyngsd.com/logo.png",
      },
    },
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
  };

  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-16 dark:bg-zinc-900 sm:px-8">
      {/* JSON-LD Structured Data */}
      <Script
        id="news-article-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      <div className="mx-auto max-w-4xl">
        {/* Back Link */}
        <Link
          href="/news"
          className="mb-8 inline-flex items-center gap-2 text-rhosyn-red hover:underline"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to News
        </Link>

        {/* Article Header */}
        <article className="rounded-lg border border-soft-gray bg-warm-white overflow-hidden">
          {/* Featured Image */}
          {article.featuredImage?.url && (
            <div className="relative h-96 w-full bg-zinc-100">
              <Image
                src={article.featuredImage.url}
                alt={article.featuredImage.alt || article.title}
                fill
                className="object-cover"
                priority
                sizes="(max-width: 1200px) 100vw, 1200px"
              />
            </div>
          )}

          {/* Article Content */}
          <div className="p-8 sm:p-12">
            {/* Meta Information */}
            <div className="mb-6 flex flex-wrap items-center gap-4 text-sm text-text-muted">
              {article.author && (
                <div className="flex items-center gap-2">
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                  <span className="font-medium">{article.author.name}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <time dateTime={article.publishedAt}>{formattedDate}</time>
              </div>
            </div>

            {/* Title */}
            <h1 className="mb-6 font-display text-4xl font-bold text-text-primary sm:text-5xl">
              {article.title}
            </h1>

            {/* Excerpt */}
            {article.excerpt && (
              <p className="mb-8 text-xl leading-relaxed text-text-secondary border-l-4 border-rhosyn-red pl-6">
                {article.excerpt}
              </p>
            )}

            {/* Article Content - Rich Text */}
            <div className="prose prose-lg max-w-none">
              {renderRichText(article.content)}
            </div>

            {/* Share Buttons */}
            <div className="mt-12 pt-8 border-t border-soft-gray">
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-text-muted">
                Share this article
              </h3>
              <div className="flex flex-wrap gap-3">
                <ShareButton
                  platform="facebook"
                  url={getArticleUrl(article.slug)}
                  title={article.title}
                />
                <ShareButton
                  platform="twitter"
                  url={getArticleUrl(article.slug)}
                  title={article.title}
                />
                <ShareButton
                  platform="email"
                  url={getArticleUrl(article.slug)}
                  title={article.title}
                />
              </div>
            </div>
          </div>
        </article>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <div className="mt-12">
            <h2 className="mb-6 font-display text-2xl font-bold text-text-primary">
              Related News
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedArticles.map((related) => (
                <NewsCard key={related.id} article={related} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Fetch single article by slug
 */
async function fetchArticle(slug: string): Promise<NewsArticle | null> {
  try {
    // TODO: Query PayloadCMS when installed
    const { getPayload } = await import('payload');
    const config = await import('@/payload.config');
    const payload = await getPayload({ config: config.default });

    const result = await payload.find({
      collection: 'news',
      where: {
        slug: { equals: slug },
        status: { equals: 'published' },
      },
      limit: 1,
      depth: 2,
    });

    if (result.docs.length === 0) {
      return null;
    }

    const doc = result.docs[0];
    return {
      id: doc.id,
      title: doc.title,
      slug: doc.slug,
      excerpt: doc.excerpt || undefined,
      content: doc.content,
      featuredImage: doc.featuredImage?.url
        ? {
            url: doc.featuredImage.url,
            alt: doc.featuredImage.alt || doc.title,
          }
        : null,
      author: doc.author?.name ? { name: doc.author.name } : undefined,
      seo: doc.seo,
      publishedAt: doc.publishedAt,
      status: doc.status,
    };
  } catch (error) {
    console.log('[News] PayloadCMS not available:', error);
    return null;
  }
}

/**
 * Fetch related articles
 */
async function fetchRelatedArticles(
  currentId: string | number
): Promise<NewsArticle[]> {
  try {
    const { getPayload } = await import('payload');
    const config = await import('@/payload.config');
    const payload = await getPayload({ config: config.default });

    const result = await payload.find({
      collection: 'news',
      where: {
        id: { not_equals: currentId },
        status: { equals: 'published' },
      },
      limit: 3,
      sort: '-publishedAt',
      depth: 1,
    });

    return result.docs.map((doc: any) => ({
      id: doc.id,
      title: doc.title,
      slug: doc.slug,
      excerpt: doc.excerpt || undefined,
      content: doc.content,
      featuredImage: doc.featuredImage?.url
        ? { url: doc.featuredImage.url, alt: doc.featuredImage.alt || doc.title }
        : null,
      author: doc.author?.name ? { name: doc.author.name } : undefined,
      publishedAt: doc.publishedAt,
      status: doc.status,
    }));
  } catch (error) {
    console.log('[News] Related articles not available');
    return [];
  }
}

/**
 * Render rich text content (Lexical)
 */
function renderRichText(content: any): React.ReactNode {
  if (!content) {
    return <p className="text-text-muted">No content available.</p>;
  }

  // TODO: Implement proper Lexical rich text rendering when PayloadCMS is installed
  // For now, return a placeholder
  return (
    <div className="space-y-4">
      <p className="text-text-secondary">
        Rich text content rendering will be implemented once PayloadCMS is
        fully integrated.
      </p>
    </div>
  );
}

/**
 * Share Button Component
 */
function ShareButton({
  platform,
  url,
  title,
}: {
  platform: 'facebook' | 'twitter' | 'email';
  url: string;
  title: string;
}) {
  const shareUrls = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
    email: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`,
  };

  const icons = {
    facebook: (
      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />
      </svg>
    ),
    twitter: (
      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" />
      </svg>
    ),
    email: (
      <svg
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
        />
      </svg>
    ),
  };

  const labels = {
    facebook: 'Facebook',
    twitter: 'Twitter',
    email: 'Email',
  };

  return (
    <a
      href={shareUrls[platform]}
      target={platform !== 'email' ? '_blank' : undefined}
      rel={platform !== 'email' ? 'noopener noreferrer' : undefined}
      className="
        inline-flex items-center gap-2 px-4 py-2
        rounded-md border border-soft-gray bg-warm-white
        text-text-primary hover:bg-zinc-100
        transition-colors duration-200
      "
    >
      {icons[platform]}
      <span className="text-sm font-medium">{labels[platform]}</span>
    </a>
  );
}

/**
 * Get full article URL
 */
function getArticleUrl(slug: string): string {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || 'https://rhosyngsd.com';
  return `${baseUrl}/news/${slug}`;
}
