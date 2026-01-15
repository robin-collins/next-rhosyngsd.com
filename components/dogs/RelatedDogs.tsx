/**
 * RelatedDogs Component
 * Unified component for displaying all related dogs on a profile page
 *
 * Features:
 * - Tabbed interface: Offspring | Siblings
 * - Shows counts for each tab
 * - Smooth tab transitions
 * - Loading states for initial data fetch
 * - Empty states when no related dogs
 * - Responsive design
 * - Reuses existing ProgenyList and SiblingsList components
 */

"use client";

import React, { useState, useEffect } from "react";
import { ProgenyList } from "./ProgenyList";
import { SiblingsList } from "./SiblingsList";
import type { SiblingsResponse } from "@/lib/schemas/dog";

interface RelatedDogsProps {
  dogSlug: string;
  dogName: string;
  className?: string;
}

type TabType = "offspring" | "siblings";

/**
 * Tab button component
 */
const TabButton: React.FC<{
  isActive: boolean;
  label: string;
  count: number | null;
  onClick: () => void;
  loading?: boolean;
}> = ({ isActive, label, count, onClick, loading }) => {
  return (
    <button
      onClick={onClick}
      className={`font-display ease-smooth focus:ring-rhosyn-red relative border-b-2 px-6 py-3 text-lg font-semibold transition-all duration-300 focus:ring-2 focus:ring-offset-2 focus:outline-none ${
        isActive
          ? "text-rhosyn-red border-rhosyn-red"
          : "text-text-secondary hover:text-text-primary hover:border-soft-gray border-transparent"
      } `}
      role="tab"
      aria-selected={isActive}
    >
      <span className="flex items-center gap-2">
        {label}
        {loading ? (
          <span className="bg-soft-gray inline-flex h-6 min-w-[2rem] animate-pulse items-center justify-center rounded-full px-2">
            <span className="h-3 w-3"></span>
          </span>
        ) : count !== null ? (
          <span
            className={`inline-flex h-6 min-w-[2rem] items-center justify-center rounded-full px-2 text-sm font-bold ${
              isActive
                ? "bg-rhosyn-red text-white"
                : "bg-warm-white text-text-secondary border-soft-gray border"
            } `}
          >
            {count}
          </span>
        ) : null}
      </span>
    </button>
  );
};

/**
 * Loading skeleton for initial data fetch
 */
const LoadingSkeleton: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="border-soft-gray flex gap-4 border-b">
        <div className="bg-soft-gray h-12 w-32 animate-pulse rounded"></div>
        <div className="bg-soft-gray h-12 w-32 animate-pulse rounded"></div>
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="bg-soft-gray h-64 animate-pulse rounded-lg"
          ></div>
        ))}
      </div>
    </div>
  );
};

/**
 * Empty state when no related dogs exist
 */
const EmptyState: React.FC<{ dogName: string }> = ({ dogName }) => {
  return (
    <div className="bg-warm-white border-soft-gray rounded-lg border p-12 text-center">
      <svg
        className="text-text-muted mx-auto mb-6 h-20 w-20"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
        />
      </svg>
      <h3 className="font-display text-text-primary mb-2 text-xl font-semibold">
        No Related Dogs
      </h3>
      <p className="text-text-secondary">
        No offspring or siblings found for {dogName}
      </p>
    </div>
  );
};

export const RelatedDogs: React.FC<RelatedDogsProps> = ({
  dogSlug,
  dogName,
  className = "",
}) => {
  const [activeTab, setActiveTab] = useState<TabType>("offspring");
  const [siblingsData, setSiblingsData] = useState<SiblingsResponse | null>(
    null,
  );
  const [progenyCount, setProgenyCount] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch initial counts and siblings data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch both siblings and progeny count in parallel
        const [siblingsResponse, progenyResponse] = await Promise.all([
          fetch(`/api/dogs/${dogSlug}/siblings`),
          fetch(`/api/dogs/${dogSlug}/progeny?sex=all&page=1&limit=1`), // Just get count
        ]);

        if (!siblingsResponse.ok || !progenyResponse.ok) {
          throw new Error("Failed to fetch related dogs data");
        }

        const [siblingsJson, progenyJson] = await Promise.all([
          siblingsResponse.json(),
          progenyResponse.json(),
        ]);

        setSiblingsData(siblingsJson);
        setProgenyCount(progenyJson.total);
      } catch (err) {
        console.error("[RelatedDogs] Error fetching data:", err);
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [dogSlug]);

  // Handle tab change
  const handleTabChange = (tab: TabType) => {
    if (tab !== activeTab) {
      setActiveTab(tab);
    }
  };

  // Render loading state
  if (loading) {
    return (
      <div className={className}>
        <div className="mb-6">
          <h2 className="font-display text-text-primary mb-2 text-3xl font-bold">
            Related Dogs
          </h2>
          <p className="text-text-secondary">
            Offspring and siblings of {dogName}
          </p>
        </div>
        <LoadingSkeleton />
      </div>
    );
  }

  // Render error state
  if (error) {
    return (
      <div className={className}>
        <div className="mb-6">
          <h2 className="font-display text-text-primary mb-2 text-3xl font-bold">
            Related Dogs
          </h2>
        </div>
        <div className="rounded-lg border border-red-200 bg-red-50 p-6">
          <p className="text-red-700">Error loading related dogs: {error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 rounded bg-red-600 px-4 py-2 text-white transition-colors hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Check if there are any related dogs
  const hasProgeny = progenyCount !== null && progenyCount > 0;
  const hasSiblings = siblingsData && siblingsData.counts.total > 0;

  // Render empty state if no related dogs
  if (!hasProgeny && !hasSiblings) {
    return (
      <div className={className}>
        <div className="mb-6">
          <h2 className="font-display text-text-primary mb-2 text-3xl font-bold">
            Related Dogs
          </h2>
        </div>
        <EmptyState dogName={dogName} />
      </div>
    );
  }

  return (
    <div className={className}>
      {/* Section Header */}
      <div className="mb-8">
        <h2 className="font-display text-text-primary mb-2 text-3xl font-bold">
          Related Dogs
        </h2>
        <p className="text-text-secondary">
          Offspring and siblings of {dogName}
        </p>
      </div>

      {/* Tab Navigation */}
      <div
        className="border-soft-gray mb-8 border-b"
        role="tablist"
        aria-label="Related dogs tabs"
      >
        <nav className="flex gap-2" aria-label="Related dogs navigation">
          <TabButton
            isActive={activeTab === "offspring"}
            label="Offspring"
            count={progenyCount}
            onClick={() => handleTabChange("offspring")}
          />
          <TabButton
            isActive={activeTab === "siblings"}
            label="Siblings"
            count={siblingsData?.counts.total ?? 0}
            onClick={() => handleTabChange("siblings")}
          />
        </nav>
      </div>

      {/* Tab Content */}
      <div className="relative">
        {/* Offspring Tab */}
        <div
          role="tabpanel"
          aria-labelledby="offspring-tab"
          className={`ease-smooth transition-all duration-300 ${
            activeTab === "offspring"
              ? "visible relative opacity-100"
              : "pointer-events-none invisible absolute inset-0 opacity-0"
          } `}
        >
          {activeTab === "offspring" && (
            <ProgenyList
              dogSlug={dogSlug}
              dogName={dogName}
              initialSexFilter="all"
            />
          )}
        </div>

        {/* Siblings Tab */}
        <div
          role="tabpanel"
          aria-labelledby="siblings-tab"
          className={`ease-smooth transition-all duration-300 ${
            activeTab === "siblings"
              ? "visible relative opacity-100"
              : "pointer-events-none invisible absolute inset-0 opacity-0"
          } `}
        >
          {activeTab === "siblings" && siblingsData && (
            <SiblingsList
              fullSiblings={siblingsData.full_siblings}
              paternalHalfSiblings={siblingsData.paternal_half_siblings}
              maternalHalfSiblings={siblingsData.maternal_half_siblings}
              counts={siblingsData.counts}
            />
          )}
        </div>
      </div>
    </div>
  );
};
