/**
 * NewsCard Component
 * Card component for displaying news articles in lists
 *
 * Features:
 * - Featured image with fallback
 * - Title and excerpt
 * - Author and publication date
 * - Click to navigate to full article
 * - Hover effect
 */

import React from "react";
import Link from "next/link";
import Image from "next/image";

interface LexicalNode {
  type: string;
  text?: string;
  children?: LexicalNode[];
}

export interface LexicalContent {
  root?: {
    children?: LexicalNode[];
  };
}

export interface NewsArticle {
  id: string | number;
  title: string;
  slug: string;
  excerpt?: string;
  content?: LexicalContent; // Rich text content
  featuredImage?: {
    url: string;
    alt?: string;
  } | null;
  author?: {
    name: string;
  };
  seo?: {
    title?: string;
    description?: string;
  };
  publishedAt: string;
  status: "draft" | "published";
  createdAt?: string;
  updatedAt?: string;
}

interface NewsCardProps {
  article: NewsArticle;
  priority?: boolean;
  className?: string;
}

export const NewsCard: React.FC<NewsCardProps> = ({
  article,
  priority = false,
  className = "",
}) => {
  const publishDate: Date = new Date(article.publishedAt);
  const formattedDate: string = publishDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <Link
      href={`/news/${article.slug}`}
      className={`group bg-warm-white border-soft-gray ease-smooth block overflow-hidden rounded-lg border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${className} `}
    >
      {/* Featured Image */}
      {article.featuredImage?.url && (
        <div className="relative h-48 w-full bg-zinc-100">
          <Image
            src={article.featuredImage.url}
            alt={article.featuredImage.alt || article.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            priority={priority}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </div>
      )}

      {/* Card Content */}
      <div className="p-6">
        {/* Meta Information */}
        <div className="text-text-muted mb-3 flex items-center gap-3 text-sm">
          {article.author && (
            <span className="flex items-center gap-1">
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
              {article.author.name}
            </span>
          )}
          <span className="flex items-center gap-1">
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
            {formattedDate}
          </span>
        </div>

        {/* Title */}
        <h3 className="font-display text-text-primary group-hover:text-rhosyn-red mb-2 text-xl font-semibold transition-colors duration-300">
          {article.title}
        </h3>

        {/* Excerpt */}
        {article.excerpt && (
          <p className="text-text-secondary line-clamp-3">{article.excerpt}</p>
        )}

        {/* Read More Link */}
        <div className="text-rhosyn-red mt-4 flex items-center gap-2 text-sm font-medium transition-all duration-300 group-hover:gap-3">
          <span>Read more</span>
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
              d="M9 5l7 7-7 7"
            />
          </svg>
        </div>
      </div>
    </Link>
  );
};
