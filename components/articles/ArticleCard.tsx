/**
 * ArticleCard Component
 * Preview card for article listings
 *
 * Features:
 * - Featured image with fallback
 * - Title and excerpt
 * - Category badge
 * - Author and publish date
 * - Click to navigate to article page
 * - Hover effect with shadow elevation
 */

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: 'health' | 'standards' | 'dentition' | 'general';
  featuredImage?: {
    url: string;
    alt: string;
  } | null;
  author: string;
  publishedAt: string;
}

interface ArticleCardProps {
  article: Article;
  priority?: boolean;
  className?: string;
}

/**
 * Get category display info
 */
const getCategoryInfo = (category: string): { label: string; color: string } => {
  const categoryMap: Record<string, { label: string; color: string }> = {
    health: { label: 'Health Conditions', color: 'bg-blue-100 text-blue-700 border-blue-300' },
    standards: { label: 'Breed Standards', color: 'bg-green-100 text-green-700 border-green-300' },
    dentition: { label: 'Dentition', color: 'bg-purple-100 text-purple-700 border-purple-300' },
    general: { label: 'General Information', color: 'bg-zinc-100 text-zinc-700 border-zinc-300' },
  };

  return categoryMap[category] || categoryMap.general;
};

/**
 * Format date for display
 */
const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const ArticleCard: React.FC<ArticleCardProps> = ({
  article,
  priority = false,
  className = '',
}) => {
  const categoryInfo = getCategoryInfo(article.category);

  return (
    <Link
      href={`/articles/${article.slug}`}
      className={`
        group block
        bg-warm-white rounded-lg overflow-hidden
        border border-soft-gray
        transition-all duration-300 ease-smooth
        hover:shadow-lg hover:-translate-y-1
        ${className}
      `}
    >
      {/* Featured Image */}
      {article.featuredImage ? (
        <div className="relative h-48 w-full bg-zinc-100">
          <Image
            src={article.featuredImage.url}
            alt={article.featuredImage.alt}
            fill
            className="object-cover"
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
          {/* Category Badge Overlay */}
          <div className="absolute top-3 left-3">
            <span
              className={`
                inline-flex items-center px-3 py-1
                text-xs font-semibold
                border rounded-full shadow-md
                ${categoryInfo.color}
              `}
            >
              {categoryInfo.label}
            </span>
          </div>
        </div>
      ) : (
        <div className="relative h-48 w-full bg-gradient-to-br from-zinc-100 to-zinc-200 flex items-center justify-center">
          {/* Fallback icon */}
          <svg
            className="w-16 h-16 text-zinc-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          {/* Category Badge */}
          <div className="absolute top-3 left-3">
            <span
              className={`
                inline-flex items-center px-3 py-1
                text-xs font-semibold
                border rounded-full shadow-md
                ${categoryInfo.color}
              `}
            >
              {categoryInfo.label}
            </span>
          </div>
        </div>
      )}

      {/* Card Content */}
      <div className="p-5">
        {/* Article Title */}
        <h3
          className="
            font-display text-xl font-semibold mb-3
            text-text-primary
            transition-colors duration-300
            group-hover:text-rhosyn-red
            line-clamp-2
          "
        >
          {article.title}
        </h3>

        {/* Excerpt */}
        <p className="text-sm text-text-secondary mb-4 line-clamp-3">
          {article.excerpt}
        </p>

        {/* Meta Info */}
        <div className="flex items-center justify-between text-xs text-text-muted">
          {/* Author */}
          <div className="flex items-center gap-1.5">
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
            <span>{article.author}</span>
          </div>

          {/* Publish Date */}
          <div className="flex items-center gap-1.5">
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
            <span>{formatDate(article.publishedAt)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};
