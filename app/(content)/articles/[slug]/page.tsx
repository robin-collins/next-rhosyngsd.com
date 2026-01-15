/**
 * Individual Article Page
 * Display full article with rich text content
 *
 * Features:
 * - Full article content with rich text rendering
 * - Featured image
 * - Author and publish date
 * - Table of contents for long articles
 * - Related articles
 * - SEO metadata
 */

import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import { getPayloadHMR } from "@payloadcms/next/utilities";
import config from "@payload-config";
import {
  TableOfContents,
  extractTOCFromLexical,
} from "@/components/articles/TableOfContents";
import { ArticleCard } from "@/components/articles/ArticleCard";

interface ArticlePageProps {
  params: Promise<{
    slug: string;
  }>;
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
 * Get category display info
 */
function getCategoryInfo(category: string): { label: string; color: string } {
  const defaultCategory = {
    label: "General Information",
    color: "bg-zinc-100 text-zinc-700 border-zinc-300",
  };

  const categoryMap: Record<string, { label: string; color: string }> = {
    health: {
      label: "Health Conditions",
      color: "bg-blue-100 text-blue-700 border-blue-300",
    },
    standards: {
      label: "Breed Standards",
      color: "bg-green-100 text-green-700 border-green-300",
    },
    dentition: {
      label: "Dentition",
      color: "bg-purple-100 text-purple-700 border-purple-300",
    },
    general: defaultCategory,
  };

  return categoryMap[category] ?? defaultCategory;
}

interface LexicalNode {
  type: string;
  tag?: string;
  listType?: string;
  text?: string;
  format?: number;
  children?: LexicalNode[];
}

interface LexicalContent {
  root?: {
    children?: LexicalNode[];
  };
}

/**
 * Render Lexical rich text content as HTML
 */
function renderLexicalContent(content: LexicalContent): React.ReactNode {
  if (!content?.root?.children) {
    return null;
  }

  return content.root.children.map((node: LexicalNode, index: number) => {
    // Heading nodes
    if (node.type === "heading" && node.tag) {
      const text =
        node.children?.map((child: LexicalNode) => child.text || "").join("") || "";

      const headingProps = {
        key: index,
        id: `heading-${index}`,
        className: "font-display text-text-primary mt-8 mb-4 font-bold first:mt-0",
      };

      switch (node.tag) {
        case "h1":
          return <h1 {...headingProps}>{text}</h1>;
        case "h2":
          return <h2 {...headingProps}>{text}</h2>;
        case "h3":
          return <h3 {...headingProps}>{text}</h3>;
        case "h4":
          return <h4 {...headingProps}>{text}</h4>;
        case "h5":
          return <h5 {...headingProps}>{text}</h5>;
        case "h6":
          return <h6 {...headingProps}>{text}</h6>;
        default:
          return <h2 {...headingProps}>{text}</h2>;
      }
    }

    // Paragraph nodes
    if (node.type === "paragraph") {
      const content = node.children?.map((child: LexicalNode, childIndex: number) => {
        if (!child.text) return null;

        let element: React.ReactNode = child.text;

        // Apply formatting
        if (child.format) {
          if (child.format & 1) {
            // Bold
            element = <strong key={`bold-${childIndex}`}>{element}</strong>;
          }
          if (child.format & 2) {
            // Italic
            element = <em key={`italic-${childIndex}`}>{element}</em>;
          }
        }

        return <React.Fragment key={childIndex}>{element}</React.Fragment>;
      });

      return (
        <p key={index} className="text-text-secondary mb-4 leading-relaxed">
          {content}
        </p>
      );
    }

    // List nodes
    if (node.type === "list") {
      const ListTag = node.listType === "number" ? "ol" : "ul";
      const items = node.children?.map((item: LexicalNode, itemIndex: number) => {
        const text =
          item.children?.map((child: LexicalNode) => child.text || "").join("") || "";
        return (
          <li key={itemIndex} className="mb-2">
            {text}
          </li>
        );
      });

      return (
        <ListTag
          key={index}
          className="text-text-secondary mb-4 list-inside list-disc space-y-2"
        >
          {items}
        </ListTag>
      );
    }

    return null;
  });
}

async function getArticleData(slug: string) {
  const payload = await getPayloadHMR({ config });

  const { docs } = await payload.find({
    collection: "articles",
    where: {
      slug: { equals: slug },
      status: { equals: "published" },
    },
    limit: 1,
  });

  const article = docs?.[0];
  if (!article) {
    return null;
  }

  // Get related articles (same category)
  const { docs: relatedDocs } = await payload.find({
    collection: "articles",
    where: {
      category: { equals: article.category },
      slug: { not_equals: slug },
      status: { equals: "published" },
    },
    limit: 3,
    sort: "-publishedAt",
  });

  return { article, relatedDocs };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const data = await getArticleData(slug).catch((error) => {
    console.error("Error loading article:", error);
    return null;
  });

  if (!data || !data.article) {
    notFound();
  }

  const article = data.article;
  const relatedDocs = data.relatedDocs;

  // Extract featured image
  let featuredImageUrl = null;
  if (article.featuredImage && typeof article.featuredImage === "object") {
    featuredImageUrl =
      article.featuredImage.url ||
      `/api/media/${article.featuredImage.filename}`;
  }

  // Extract author name
  let authorName = "Unknown";
  if (article.author && typeof article.author === "object") {
    authorName = article.author.name || article.author.email || "Unknown";
  }

  // Extract TOC from content
  const tocItems = extractTOCFromLexical(article.content);

  const relatedArticles = relatedDocs.map((doc) => ({
    id: String(doc.id),
    slug: doc.slug,
    title: doc.title,
    excerpt: doc.excerpt || "",
    category: doc.category as "health" | "standards" | "dentition" | "general",
    featuredImage: doc.featuredImage
      ? {
          url:
            (doc.featuredImage as { url?: string; filename?: string }).url ||
            `/api/media/${(doc.featuredImage as { filename?: string }).filename}`,
          alt: doc.title,
        }
      : null,
    author:
      typeof doc.author === "object" && doc.author !== null
        ? (doc.author as { name?: string }).name || "Unknown"
        : "Unknown",
    publishedAt: doc.publishedAt || doc.createdAt,
  }));

  const categoryInfo = getCategoryInfo(article.category);

  // Article structured data
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt || "",
    image: featuredImageUrl || undefined,
    author: {
      "@type": "Person",
      name: authorName,
    },
    publisher: {
      "@type": "Organization",
      name: "Rhosyn German Shepherds",
      logo: {
        "@type": "ImageObject",
        url: "https://rhosyngsd.com/logo.png",
      },
    },
    datePublished: article.publishedAt || article.createdAt,
    dateModified:
      article.updatedAt || article.publishedAt || article.createdAt,
  };

  return (
      <div className="min-h-screen bg-zinc-50 py-12">
        {/* JSON-LD Structured Data */}
        <Script
          id="article-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav className="text-text-muted mb-8 flex items-center gap-2 text-sm">
            <Link
              href="/"
              className="hover:text-text-primary transition-colors"
            >
              Home
            </Link>
            <span>/</span>
            <Link
              href="/articles"
              className="hover:text-text-primary transition-colors"
            >
              Articles
            </Link>
            <span>/</span>
            <span className="text-text-secondary">{article.title}</span>
          </nav>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Main Content */}
            <article className="lg:col-span-8">
              {/* Article Header */}
              <header className="border-soft-gray mb-6 rounded-lg border bg-white p-8">
                {/* Category Badge */}
                <div className="mb-4">
                  <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold ${categoryInfo.color} `}
                  >
                    {categoryInfo.label}
                  </span>
                </div>

                {/* Title */}
                <h1 className="text-text-primary font-display mb-4 text-4xl font-bold">
                  {article.title}
                </h1>

                {/* Excerpt */}
                {article.excerpt && (
                  <p className="text-text-secondary mb-6 text-lg leading-relaxed">
                    {article.excerpt}
                  </p>
                )}

                {/* Meta Info */}
                <div className="text-text-muted border-soft-gray flex items-center gap-6 border-t pt-4 text-sm">
                  {/* Author */}
                  <div className="flex items-center gap-2">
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
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                    <span>{authorName}</span>
                  </div>

                  {/* Publish Date */}
                  <div className="flex items-center gap-2">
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
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    <span>
                      {formatDate(article.publishedAt || article.createdAt)}
                    </span>
                  </div>
                </div>
              </header>

              {/* Featured Image */}
              {featuredImageUrl && (
                <div className="border-soft-gray relative mb-6 h-96 w-full overflow-hidden rounded-lg border">
                  <Image
                    src={featuredImageUrl}
                    alt={article.title}
                    fill
                    className="object-cover"
                    priority
                    sizes="(max-width: 1024px) 100vw, 66vw"
                  />
                </div>
              )}

              {/* Article Content */}
              <div className="border-soft-gray prose prose-zinc max-w-none rounded-lg border bg-white p-8">
                <div className="article-content">
                  {renderLexicalContent(article.content)}
                </div>
              </div>
            </article>

            {/* Sidebar */}
            <aside className="lg:col-span-4">
              {/* Table of Contents */}
              {tocItems.length > 0 && (
                <div className="sticky top-24 mb-8">
                  <TableOfContents items={tocItems} />
                </div>
              )}
            </aside>
          </div>

          {/* Related Articles */}
          {relatedArticles.length > 0 && (
            <section className="mt-12">
              <h2 className="text-text-primary font-display mb-6 text-2xl font-bold">
                Related Articles
              </h2>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {relatedArticles.map((related) => (
                  <ArticleCard key={related.id} article={related} />
                ))}
              </div>
            </section>
          )}
      </div>
    </div>
  );
}

/**
 * Generate metadata for SEO
 */
export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  try {
    const { slug } = await params;
    const payload = await getPayloadHMR({ config });

    const { docs } = await payload.find({
      collection: "articles",
      where: {
        slug: { equals: slug },
        status: { equals: "published" },
      },
      limit: 1,
    });

    const article = docs?.[0];
    if (!article) {
      return {
        title: "Article Not Found",
      };
    }

    const metaTitle = article.seo?.title || article.title;
    const metaDescription = article.seo?.description || article.excerpt || "";

    // Extract author name
    let authorName = "Rhosyn German Shepherds";
    if (article.author && typeof article.author === "object") {
      authorName = article.author.name || article.author.email || authorName;
    }

    // Extract featured image
    let featuredImageUrl = null;
    if (article.featuredImage && typeof article.featuredImage === "object") {
      featuredImageUrl =
        article.featuredImage.url ||
        `/api/media/${article.featuredImage.filename}`;
    }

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
          ? [{ url: featuredImageUrl, alt: article.title }]
          : undefined,
        url: `https://rhosyngsd.com/articles/${slug}`,
      },
      twitter: {
        card: "summary_large_image",
        title: metaTitle,
        description: metaDescription,
        images: featuredImageUrl ? [featuredImageUrl] : undefined,
      },
    };
  } catch {
    return {
      title: "Article",
    };
  }
}
