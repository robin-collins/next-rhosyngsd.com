"use client";

import { useSearchStore } from "@/lib/stores/search";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Dog } from "@/lib/schemas/dog";

interface SearchResultsProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * SearchResults Component
 *
 * Features:
 * - Dropdown results list
 * - Dog name with sex indicator
 * - Registration number if available
 * - Click to navigate to dog page
 * - "No results" state
 * - "View all X results" link
 */
export default function SearchResults({ isOpen, onClose }: SearchResultsProps) {
  const router = useRouter();
  const { searchResults, searchQuery, isLoading } = useSearchStore();

  if (!isOpen) return null;

  const handleResultClick = (dogName: string) => {
    // Navigate to dog page
    const slug = dogName.toLowerCase().replace(/\s+/g, "-");
    router.push(`/dogs/${slug}`);
    onClose();
  };

  const handleViewAll = () => {
    router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
    onClose();
  };

  return (
    <div className="absolute top-full right-0 left-0 z-50 mt-2 max-h-96 overflow-hidden overflow-y-auto rounded-md border border-gray-200 bg-white shadow-lg">
      {isLoading ? (
        <div className="text-text-muted p-4 text-center">
          <div className="flex items-center justify-center gap-2">
            <div className="border-rhosyn-red h-4 w-4 animate-spin rounded-full border-2 border-t-transparent" />
            <span>Searching...</span>
          </div>
        </div>
      ) : searchResults.length === 0 ? (
        <div className="text-text-muted p-4 text-center">
          <p className="text-sm">
            No dogs found matching &quot;{searchQuery}&quot;
          </p>
          <p className="mt-1 text-xs">Try a different name or spelling</p>
        </div>
      ) : (
        <>
          <div className="divide-y divide-gray-100">
            {searchResults.slice(0, 10).map((dog: Dog) => (
              <button
                key={dog.id}
                onClick={() => handleResultClick(dog.name)}
                className="hover:bg-rose-tint focus:bg-rose-tint w-full px-4 py-3 text-left transition-colors duration-150 focus:outline-none"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-text-primary truncate font-medium">
                        {dog.name}
                      </span>
                      {dog.sex && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-xs ${
                            dog.sex === "M"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-pink-100 text-pink-700"
                          }`}
                        >
                          {dog.sex === "M" ? "Male" : "Female"}
                        </span>
                      )}
                    </div>
                    {dog.registration_number && (
                      <p className="text-text-muted mt-0.5 text-xs">
                        {dog.registration_number}
                      </p>
                    )}
                    {dog.date_of_birth && (
                      <p className="text-text-light mt-0.5 text-xs">
                        Born:{" "}
                        {new Date(dog.date_of_birth).toLocaleDateString(
                          "en-GB",
                          {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          },
                        )}
                      </p>
                    )}
                  </div>
                  <svg
                    className="text-text-light h-4 w-4 flex-shrink-0"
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
              </button>
            ))}
          </div>

          {/* View All Results Link */}
          {searchResults.length > 10 && (
            <div className="border-t border-gray-200 bg-gray-50">
              <button
                onClick={handleViewAll}
                className="text-rhosyn-red w-full px-4 py-3 text-sm font-medium transition-colors duration-150 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none"
              >
                View all {searchResults.length} results
              </button>
            </div>
          )}

          {searchResults.length <= 10 && searchResults.length > 5 && (
            <div className="border-t border-gray-200 bg-gray-50">
              <button
                onClick={handleViewAll}
                className="text-text-muted hover:text-rhosyn-red w-full px-4 py-2 text-xs transition-colors duration-150 focus:outline-none"
              >
                View full results page
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
