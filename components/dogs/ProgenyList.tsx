/**
 * ProgenyList Component
 * Displays a list of offspring (progeny) for a dog
 *
 * Features:
 * - Lazy loading with pagination
 * - Filter by sex (M/F/All)
 * - Count badge showing total offspring
 * - Uses DogCard components for consistent display
 * - Loading states with skeletons
 * - Error handling
 */

"use client";

import React, { useState, useEffect } from "react";
import { Dog, ProgenyResponse } from "@/lib/schemas/dog";
import { DogCard } from "./DogCard";
import { DogCardGrid } from "./DogCardGrid";
import { DogCardSkeleton } from "./DogCardSkeleton";

interface ProgenyListProps {
  dogSlug: string;
  dogName: string;
  className?: string;
  initialSexFilter?: "M" | "F" | "all";
}

type SexFilter = "M" | "F" | "all";

/**
 * Generate slug from dog name for URL
 */
const generateSlug = (name: string): string => {
  return name
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
};

export const ProgenyList: React.FC<ProgenyListProps> = ({
  dogSlug,
  dogName,
  className = "",
  initialSexFilter = "all",
}) => {
  const [progeny, setProgeny] = useState<Dog[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [sexFilter, setSexFilter] = useState<SexFilter>(initialSexFilter);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);

  // Fetch progeny data
  const fetchProgeny = async (pageNum: number, sex: SexFilter, append = false) => {
    try {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const params = new URLSearchParams({
        sex,
        page: pageNum.toString(),
        limit: "20",
      });

      const response = await fetch(`/api/dogs/${dogSlug}/progeny?${params}`);

      if (!response.ok) {
        throw new Error("Failed to fetch progeny");
      }

      const data: ProgenyResponse = await response.json();

      if (append) {
        setProgeny((prev) => [...prev, ...data.progeny]);
      } else {
        setProgeny(data.progeny);
      }

      setTotal(data.total);
      setPage(data.page);
      setTotalPages(data.totalPages);
    } catch (err) {
      console.error("[ProgenyList] Error fetching progeny:", err);
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  // Initial load and filter changes
  useEffect(() => {
    setPage(1);
    fetchProgeny(1, sexFilter, false);
  }, [sexFilter, dogSlug]);

  // Handle filter change
  const handleFilterChange = (newFilter: SexFilter) => {
    if (newFilter !== sexFilter) {
      setSexFilter(newFilter);
    }
  };

  // Load more (pagination)
  const handleLoadMore = () => {
    if (page < totalPages && !loadingMore) {
      const nextPage = page + 1;
      fetchProgeny(nextPage, sexFilter, true);
    }
  };

  // Render loading state
  if (loading) {
    return (
      <div className={className}>
        <div className="mb-6">
          <h2 className="font-display text-2xl font-bold text-text-primary mb-2">
            Offspring
          </h2>
          <div className="h-6 w-24 bg-soft-gray animate-pulse rounded"></div>
        </div>
        <DogCardGrid>
          {Array.from({ length: 6 }).map((_, i) => (
            <DogCardSkeleton key={i} />
          ))}
        </DogCardGrid>
      </div>
    );
  }

  // Render error state
  if (error) {
    return (
      <div className={className}>
        <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700">Error loading offspring: {error}</p>
          <button
            onClick={() => fetchProgeny(1, sexFilter, false)}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Render empty state
  if (total === 0) {
    return (
      <div className={className}>
        <div className="mb-6">
          <h2 className="font-display text-2xl font-bold text-text-primary mb-2">
            Offspring
          </h2>
        </div>
        <div className="p-8 text-center bg-warm-white border border-soft-gray rounded-lg">
          <svg
            className="w-16 h-16 mx-auto mb-4 text-text-muted"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
            />
          </svg>
          <p className="text-text-secondary">
            No recorded offspring for {dogName}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      {/* Header with count and filters */}
      <div className="mb-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          {/* Title and count */}
          <div>
            <h2 className="font-display text-2xl font-bold text-text-primary mb-2">
              Offspring
            </h2>
            <span className="inline-flex items-center px-3 py-1 bg-rhosyn-red text-white text-sm font-semibold rounded-full">
              {total} {total === 1 ? "dog" : "dogs"}
            </span>
          </div>

          {/* Sex filter buttons */}
          <div className="flex gap-2">
            <button
              onClick={() => handleFilterChange("all")}
              className={`
                px-4 py-2 rounded-lg font-medium text-sm
                transition-all duration-200
                ${
                  sexFilter === "all"
                    ? "bg-rhosyn-red text-white shadow-md"
                    : "bg-warm-white text-text-secondary border border-soft-gray hover:border-rhosyn-red hover:text-rhosyn-red"
                }
              `}
            >
              All
            </button>
            <button
              onClick={() => handleFilterChange("M")}
              className={`
                px-4 py-2 rounded-lg font-medium text-sm
                transition-all duration-200
                ${
                  sexFilter === "M"
                    ? "bg-blue-600 text-white shadow-md"
                    : "bg-warm-white text-text-secondary border border-soft-gray hover:border-blue-600 hover:text-blue-600"
                }
              `}
            >
              Males
            </button>
            <button
              onClick={() => handleFilterChange("F")}
              className={`
                px-4 py-2 rounded-lg font-medium text-sm
                transition-all duration-200
                ${
                  sexFilter === "F"
                    ? "bg-pink-600 text-white shadow-md"
                    : "bg-warm-white text-text-secondary border border-soft-gray hover:border-pink-600 hover:text-pink-600"
                }
              `}
            >
              Females
            </button>
          </div>
        </div>
      </div>

      {/* Progeny grid */}
      <DogCardGrid>
        {progeny.map((dog) => (
          <DogCard
            key={dog.id}
            dog={dog}
            photoUrl={null} // Photos would need to be fetched separately if needed
          />
        ))}
      </DogCardGrid>

      {/* Load more button */}
      {page < totalPages && (
        <div className="mt-8 text-center">
          <button
            onClick={handleLoadMore}
            disabled={loadingMore}
            className={`
              px-6 py-3 rounded-lg font-medium
              transition-all duration-200
              ${
                loadingMore
                  ? "bg-soft-gray text-text-muted cursor-not-allowed"
                  : "bg-rhosyn-red text-white hover:bg-rhosyn-dark shadow-md hover:shadow-lg"
              }
            `}
          >
            {loadingMore ? (
              <span className="flex items-center gap-2">
                <svg
                  className="animate-spin h-5 w-5"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Loading...
              </span>
            ) : (
              `Load More (${progeny.length} of ${total})`
            )}
          </button>
        </div>
      )}
    </div>
  );
};
