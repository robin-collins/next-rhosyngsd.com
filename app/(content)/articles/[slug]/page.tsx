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

import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Script from 'next/script';
import { getPayloadHMR } from '@payloadcms/next/utilities';
import config from '@payload-config';
import { TableOfContents, extractTOCFromLexical } from '@/components/articles/TableOfContents';
import { ArticleCard } from '@/components/articles/ArticleCard';

interface ArticlePageProps {
  params: {
    slug: string;
  };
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
 * Get category display info
 */
function getCategoryInfo(category: string): { label: string; color: string } {
  const categoryMap: Record<string, { label: string; color: string }> = {
    health: { label: 'Health Conditions', color: 'bg-blue-100 text-blue-700 border-blue-300' },
    standards: { label: 'Breed Standards', color: 'bg-green-100 text-green-700 border-green-300' },
    dentition: { label: 'Dentition', color: 'bg-purple-100 text-purple-700 border-purple-300' },
    general: { label: 'General Information', color: 'bg-zinc-100 text-zinc-700 border-zinc-300' },
  };

  return categoryMap[category] || categoryMap.general;
}

/**
 * Render Lexical rich text content as HTML
 */
function renderLexicalContent(content: any): React.ReactNode {
  if (!content?.root?.children) {
    return null;
  }

  return content.root.children.map((node: any, index: number) => {
    // Heading nodes
    if (node.type === 'heading' && node.tag) {
      const HeadingTag = node.tag as keyof JSX.IntrinsicElements;
      const text = node.children?.map((child: any) => child.text || '').join('') || '';

      return (
        <HeadingTag
          key={index}
          id={`heading-${index}`}
          className="font-display font-bold text-text-primary mb-4 mt-8 first:mt-0"
        >
          {text}
        </HeadingTag>
      );
    }

    // Paragraph nodes
    if (node.type === 'paragraph') {
      const content = node.children?.map((child: any, childIndex: number) => {
        if (!child.text) return null;

        let element = child.text;

        // Apply formatting
        if (child.format) {
          if (child.format & 1) { // Bold
            element = <strong key={childIndex}>{element}</strong>;
          }
          if (child.format & 2) { // Italic
            element = <em key={childIndex}>{element}</em>;
          }
        }

        return <React.Fragment key={childIndex}>{element}</React.Fragment>;
      });

      return (
        <p key={index} className="text-text-secondary leading-relaxed mb-4">
          {content}
        </p>
      );
    }

    // List nodes
    if (node.type === 'list') {
      const ListTag = node.listType === 'number' ? 'ol' : 'ul';
      const items = node.children?.map((item: any, itemIndex: number) => {
        const text = item.children?.map((child: any) => child.text || '').join('') || '';
        return (
          <li key={itemIndex} className="mb-2">
            {text}
          </li>
        );
      });

      return (
        <ListTag key={index} className="list-disc list-inside text-text-secondary mb-4 space-y-2">
          {items}
        </ListTag>
      );
    }

    return null;
  });
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  try {
    // Get PayloadCMS instance
    const payload = await getPayloadHMR({ config });

    // Fetch article by slug
    const { docs } = await payload.find({
      collection: 'articles',
      where: {
        slug: { equals: params.slug },
        status: { equals: 'published' },
      },
      limit: 1,
    });

    if (!docs || docs.length === 0) {
      notFound();
    }

    const article = docs[0];

    // Extract featured image
    let featuredImageUrl = null;
    if (article.featuredImage && typeof article.featuredImage === 'object') {
      featuredImageUrl = article.featuredImage.url || `/api/media/${article.featuredImage.filename}`;
    }

    // Extract author name
    let authorName = 'Unknown';
    if (article.author && typeof article.author === 'object') {
      authorName = article.author.name || article.author.email || 'Unknown';
    }

    // Extract TOC from content
    const tocItems = extractTOCFromLexical(article.content);

    // Get related articles (same category)
    const { docs: relatedDocs } = await payload.find({
      collection: 'articles',
      where: {
        category: { equals: article.category },
        slug: { not_equals: params.slug },
        status: { equals: 'published' },
      },
      limit: 3,
      sort: '-publishedAt',
    });

    const relatedArticles = relatedDocs.map((doc: any) => ({
      id: doc.id,
      slug: doc.slug,
      title: doc.title,
      excerpt: doc.excerpt || '',
      category: doc.category,
      featuredImage: doc.featuredImage
        ? {
            url: doc.featuredImage.url || `/api/media/${doc.featuredImage.filename}`,
            alt: doc.title,
          }
        : null,
      author: typeof doc.author === 'object' ? doc.author.name || 'Unknown' : 'Unknown',
      publishedAt: doc.publishedAt || doc.createdAt,
    }));

    const categoryInfo = getCategoryInfo(article.category);

    // Article structured data
    const articleSchema = {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: article.title,
      description: article.excerpt || '',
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
      dateModified: article.updatedAt || article.publishedAt || article.createdAt,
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
          <nav className="mb-8 flex items-center gap-2 text-sm text-text-muted">
            <Link href="/" className="hover:text-text-primary transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/articles" className="hover:text-text-primary transition-colors">
              Articles
            </Link>
            <span>/</span>
            <span className="text-text-secondary">{article.title}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Main Content */}
            <article className="lg:col-span-8">
              {/* Article Header */}
              <header className="bg-white rounded-lg border border-soft-gray p-8 mb-6">
                {/* Category Badge */}
                <div className="mb-4">
                  <span
                    className={`
                      inline-flex items-center px-3 py-1
                      text-sm font-semibold
                      border rounded-full
                      ${categoryInfo.color}
                    `}
                  >
                    {categoryInfo.label}
                  </span>
                </div>

                {/* Title */}
                <h1 className="text-4xl font-bold text-text-primary font-display mb-4">
                  {article.title}
                </h1>

                {/* Excerpt */}
                {article.excerpt && (
                  <p className="text-lg text-text-secondary mb-6 leading-relaxed">
                    {article.excerpt}
                  </p>
                )}

                {/* Meta Info */}
                <div className="flex items-center gap-6 text-sm text-text-muted border-t border-soft-gray pt-4">
                  {/* Author */}
                  <div className="flex items-center gap-2">
                    <svg
                      className="w-4 h-4"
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
                      className="w-4 h-4"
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
                    <span>{formatDate(article.publishedAt || article.createdAt)}</span>
                  </div>
                </div>
              </header>

              {/* Featured Image */}
              {featuredImageUrl && (
                <div className="relative w-full h-96 rounded-lg overflow-hidden mb-6 border border-soft-gray">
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
              <div className="bg-white rounded-lg border border-soft-gray p-8 prose prose-zinc max-w-none">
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
              <h2 className="text-2xl font-bold text-text-primary font-display mb-6">
                Related Articles
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedArticles.map((related) => (
                  <ArticleCard key={related.id} article={related} />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    );
  } catch (error) {
    console.error('Error loading article:', error);
    notFound();
  }
}

/**
 * Generate metadata for SEO
 */
export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  try {
    const payload = await getPayloadHMR({ config });

    const { docs } = await payload.find({
      collection: 'articles',
      where: {
        slug: { equals: params.slug },
        status: { equals: 'published' },
      },
      limit: 1,
    });

    if (!docs || docs.length === 0) {
      return {
        title: 'Article Not Found',
      };
    }

    const article = docs[0];
    const metaTitle = article.seo?.title || article.title;
    const metaDescription = article.seo?.description || article.excerpt || '';

    // Extract author name
    let authorName = 'Rhosyn German Shepherds';
    if (article.author && typeof article.author === 'object') {
      authorName = article.author.name || article.author.email || authorName;
    }

    // Extract featured image
    let featuredImageUrl = null;
    if (article.featuredImage && typeof article.featuredImage === 'object') {
      featuredImageUrl = article.featuredImage.url || `/api/media/${article.featuredImage.filename}`;
    }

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
        images: featuredImageUrl ? [{ url: featuredImageUrl, alt: article.title }] : undefined,
        url: `https://rhosyngsd.com/articles/${params.slug}`,
      },
      twitter: {
        card: 'summary_large_image',
        title: metaTitle,
        description: metaDescription,
        images: featuredImageUrl ? [featuredImageUrl] : undefined,
      },
    };
  } catch (error) {
    return {
      title: 'Article',
    };
  }
}
