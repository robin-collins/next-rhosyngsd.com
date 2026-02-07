import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import { ChevronLeft, User, Calendar, Facebook, Twitter, Mail } from "lucide-react";
import {
  NewsCard,
  type NewsArticle,
  type LexicalContent,
} from "@/components/news/NewsCard";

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
      title: "Article Not Found",
    };
  }

  const metaTitle = article.seo?.title || article.title;
  const metaDescription = article.seo?.description || article.excerpt || "";
  const authorName = article.author?.name || "Rhosyn German Shepherds";
  const featuredImageUrl = article.featuredImage?.url;

  return {
    title: metaTitle,
    description: metaDescription,
    authors: [{ name: authorName }],
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      type: "article",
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
      card: "summary_large_image",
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
  const formattedDate = publishDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Article structured data
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.excerpt || "",
    image: article.featuredImage?.url || undefined,
    author: {
      "@type": "Person",
      name: article.author?.name || "Rhosyn German Shepherds",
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
    <div className="min-h-screen bg-zinc-50 px-4 py-16 sm:px-8 dark:bg-zinc-900">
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
          className="text-rhosyn-red mb-8 inline-flex items-center gap-2 hover:underline"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to News
        </Link>

        {/* Article Header */}
        <article className="border-soft-gray bg-warm-white overflow-hidden rounded-lg border">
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
            <div className="text-text-muted mb-6 flex flex-wrap items-center gap-4 text-sm">
              {article.author && (
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  <span className="font-medium">{article.author.name}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                <time dateTime={article.publishedAt}>{formattedDate}</time>
              </div>
            </div>

            {/* Title */}
            <h1 className="font-display text-text-primary mb-6 text-4xl font-bold sm:text-5xl">
              {article.title}
            </h1>

            {/* Excerpt */}
            {article.excerpt && (
              <p className="text-text-secondary border-rhosyn-red mb-8 border-l-4 pl-6 text-xl leading-relaxed">
                {article.excerpt}
              </p>
            )}

            {/* Article Content - Rich Text */}
            <div className="prose prose-lg max-w-none">
              {renderRichText(article.content)}
            </div>

            {/* Share Buttons */}
            <div className="border-soft-gray mt-12 border-t pt-8">
              <h3 className="text-text-muted mb-4 text-sm font-semibold tracking-wide uppercase">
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
            <h2 className="font-display text-text-primary mb-6 text-2xl font-bold">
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
    const { getPayload } = await import("payload");
    const config = await import("@/payload.config");
    const payload = await getPayload({ config: config.default });

    const result = await payload.find({
      collection: "news",
      where: {
        slug: { equals: slug },
        status: { equals: "published" },
      },
      limit: 1,
      depth: 2,
    });

    const doc = result.docs[0] as
      | {
          id: string | number;
          title: string;
          slug: string;
          excerpt?: string;
          content: unknown;
          featuredImage?: { url?: string; alt?: string };
          author?: { name?: string };
          seo?: { title?: string; description?: string };
          publishedAt: string;
          status: string;
        }
      | undefined;

    if (!doc) {
      return null;
    }

    return {
      id: doc.id,
      title: doc.title,
      slug: doc.slug,
      excerpt: doc.excerpt || undefined,
      content: doc.content as LexicalContent | undefined,
      featuredImage: doc.featuredImage?.url
        ? {
            url: doc.featuredImage.url,
            alt: doc.featuredImage.alt || doc.title,
          }
        : null,
      author: doc.author?.name ? { name: doc.author.name } : undefined,
      seo: doc.seo,
      publishedAt: doc.publishedAt,
      status: doc.status as "draft" | "published",
    };
  } catch (error) {
    console.log("[News] PayloadCMS not available:", error);
    return null;
  }
}

interface PayloadNewsDoc {
  id: string | number;
  title: string;
  slug: string;
  excerpt?: string;
  content: unknown;
  featuredImage?: {
    url: string;
    alt?: string;
  };
  author?: {
    name: string;
  };
  publishedAt: string;
  status: string;
}

/**
 * Fetch related articles
 */
async function fetchRelatedArticles(
  currentId: string | number,
): Promise<NewsArticle[]> {
  try {
    const { getPayload } = await import("payload");
    const config = await import("@/payload.config");
    const payload = await getPayload({ config: config.default });

    const result = await payload.find({
      collection: "news",
      where: {
        id: { not_equals: currentId },
        status: { equals: "published" },
      },
      limit: 3,
      sort: "-publishedAt",
      depth: 1,
    });

    return (result.docs as PayloadNewsDoc[]).map((doc) => ({
      id: doc.id,
      title: doc.title,
      slug: doc.slug,
      excerpt: doc.excerpt || undefined,
      content: doc.content as LexicalContent | undefined,
      featuredImage: doc.featuredImage?.url
        ? {
            url: doc.featuredImage.url,
            alt: doc.featuredImage.alt || doc.title,
          }
        : null,
      author: doc.author?.name ? { name: doc.author.name } : undefined,
      publishedAt: doc.publishedAt,
      status: doc.status as "draft" | "published",
    }));
  } catch {
    console.log("[News] Related articles not available");
    return [];
  }
}

/**
 * Render rich text content (Lexical)
 */
function renderRichText(content: unknown): React.ReactNode {
  if (!content) {
    return <p className="text-text-muted">No content available.</p>;
  }

  // TODO: Implement proper Lexical rich text rendering when PayloadCMS is installed
  // For now, return a placeholder
  return (
    <div className="space-y-4">
      <p className="text-text-secondary">
        Rich text content rendering will be implemented once PayloadCMS is fully
        integrated.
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
  platform: "facebook" | "twitter" | "email";
  url: string;
  title: string;
}) {
  const shareUrls = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
    email: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`,
  };

  const icons = {
    facebook: <Facebook className="h-5 w-5" />,
    twitter: <Twitter className="h-5 w-5" />,
    email: <Mail className="h-5 w-5" />,
  };

  const labels = {
    facebook: "Facebook",
    twitter: "Twitter",
    email: "Email",
  };

  return (
    <a
      href={shareUrls[platform]}
      target={platform !== "email" ? "_blank" : undefined}
      rel={platform !== "email" ? "noopener noreferrer" : undefined}
      className="border-soft-gray bg-warm-white text-text-primary inline-flex items-center gap-2 rounded-md border px-4 py-2 transition-colors duration-200 hover:bg-zinc-100"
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
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://rhosyngsd.com";
  return `${baseUrl}/news/${slug}`;
}
