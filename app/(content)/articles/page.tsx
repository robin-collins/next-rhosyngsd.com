/**
 * Articles Listing Page
 * Educational breed articles on health, dentition, and breed standards
 *
 * Features:
 * - Category filtering (health, standards, dentition, general)
 * - Article grid layout
 * - SEO optimized
 * - Server-side data fetching
 */

"use client";

import React, { useState, useEffect } from "react";
import type { Metadata } from "next";
import { ArticleCard, Article } from "@/components/articles/ArticleCard";
import {
  CategoryFilter,
  ArticleCategory,
} from "@/components/articles/CategoryFilter";

interface ArticlesResponse {
  articles: Article[];
  byCategory: {
    health: Article[];
    standards: Article[];
    dentition: Article[];
    general: Article[];
  };
  counts: {
    all: number;
    health: number;
    standards: number;
    dentition: number;
    general: number;
  };
  error?: string;
  message?: string;
}

export default function ArticlesPage() {
  const [activeCategory, setActiveCategory] = useState<ArticleCategory>("all");
  const [articlesData, setArticlesData] = useState<ArticlesResponse | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch articles on mount and when category changes
  useEffect(() => {
    const fetchArticles = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `/api/articles?category=${activeCategory}`,
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch articles");
        }

        setArticlesData(data);
      } catch (err) {
        console.error("Error fetching articles:", err);
        setError(
          err instanceof Error ? err.message : "Failed to load articles",
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchArticles();
  }, [activeCategory]);

  // Get articles for current category
  const displayedArticles = articlesData?.articles || [];

  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-text-primary font-display mb-3 text-4xl font-bold">
            Breed Information & Articles
          </h1>
          <p className="text-text-secondary max-w-3xl text-lg">
            Educational content about German Shepherd health, dentition, breed
            standards, and care. Learn from our decades of breeding experience
            and expertise.
          </p>
        </div>

        {/* Category Filter */}
        <CategoryFilter
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          counts={articlesData?.counts}
          className="mb-8"
        />

        {/* Error State */}
        {error && (
          <div className="mb-8 rounded-lg border border-red-200 bg-red-50 p-6">
            <div className="flex items-start gap-3">
              <svg
                className="mt-0.5 h-6 w-6 flex-shrink-0 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <div>
                <h3 className="mb-1 font-semibold text-red-900">
                  Error Loading Articles
                </h3>
                <p className="text-sm text-red-700">{error}</p>
                {error.includes("PayloadCMS") && (
                  <p className="mt-2 text-xs text-red-600">
                    The content management system is not yet configured. Please
                    check back later.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="border-soft-gray animate-pulse overflow-hidden rounded-lg border bg-white"
              >
                <div className="h-48 bg-zinc-200"></div>
                <div className="space-y-3 p-5">
                  <div className="h-6 w-3/4 rounded bg-zinc-200"></div>
                  <div className="h-4 w-full rounded bg-zinc-200"></div>
                  <div className="h-4 w-5/6 rounded bg-zinc-200"></div>
                  <div className="h-3 w-1/2 rounded bg-zinc-200"></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Articles Grid */}
        {!isLoading && !error && displayedArticles.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {displayedArticles.map((article, index) => (
              <ArticleCard
                key={article.id}
                article={article}
                priority={index < 3}
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && displayedArticles.length === 0 && (
          <div className="border-soft-gray rounded-lg border bg-white p-12 text-center">
            <svg
              className="mx-auto mb-4 h-16 w-16 text-zinc-400"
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
            <h3 className="text-text-primary mb-2 text-xl font-semibold">
              No Articles Found
            </h3>
            <p className="text-text-secondary">
              {activeCategory === "all"
                ? "No articles have been published yet. Check back soon!"
                : `No articles found in the ${activeCategory} category.`}
            </p>
          </div>
        )}

        {/* Info Banner */}
        {!isLoading && !error && displayedArticles.length > 0 && (
          <div className="mt-12 rounded-lg border border-blue-200 bg-blue-50 p-6">
            <div className="flex items-start gap-3">
              <svg
                className="mt-0.5 h-6 w-6 flex-shrink-0 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <div>
                <h3 className="mb-1 font-semibold text-blue-900">
                  Educational Resources
                </h3>
                <p className="text-sm text-blue-700">
                  These articles are for educational purposes only and should
                  not replace professional veterinary advice. Always consult
                  with a qualified veterinarian for specific health concerns.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
