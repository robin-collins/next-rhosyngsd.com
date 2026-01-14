'use client';

import { useSearchStore } from '@/lib/stores/search';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { Dog } from '@/lib/schemas/dog';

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
    const slug = dogName.toLowerCase().replace(/\s+/g, '-');
    router.push(`/dogs/${slug}`);
    onClose();
  };

  const handleViewAll = () => {
    router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
    onClose();
  };

  return (
    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-md shadow-lg
                    border border-gray-200 overflow-hidden z-50 max-h-96 overflow-y-auto">
      {isLoading ? (
        <div className="p-4 text-center text-text-muted">
          <div className="flex items-center justify-center gap-2">
            <div className="w-4 h-4 border-2 border-rhosyn-red border-t-transparent rounded-full animate-spin" />
            <span>Searching...</span>
          </div>
        </div>
      ) : searchResults.length === 0 ? (
        <div className="p-4 text-center text-text-muted">
          <p className="text-sm">No dogs found matching &quot;{searchQuery}&quot;</p>
          <p className="text-xs mt-1">Try a different name or spelling</p>
        </div>
      ) : (
        <>
          <div className="divide-y divide-gray-100">
            {searchResults.slice(0, 10).map((dog: Dog) => (
              <button
                key={dog.id}
                onClick={() => handleResultClick(dog.name)}
                className="w-full px-4 py-3 text-left hover:bg-rose-tint transition-colors
                           duration-150 focus:outline-none focus:bg-rose-tint"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-text-primary truncate">
                        {dog.name}
                      </span>
                      {dog.sex && (
                        <span
                          className={`text-xs px-1.5 py-0.5 rounded ${
                            dog.sex === 'M'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-pink-100 text-pink-700'
                          }`}
                        >
                          {dog.sex === 'M' ? 'Male' : 'Female'}
                        </span>
                      )}
                    </div>
                    {dog.registration_number && (
                      <p className="text-xs text-text-muted mt-0.5">
                        {dog.registration_number}
                      </p>
                    )}
                    {dog.date_of_birth && (
                      <p className="text-xs text-text-light mt-0.5">
                        Born:{' '}
                        {new Date(dog.date_of_birth).toLocaleDateString('en-GB', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    )}
                  </div>
                  <svg
                    className="w-4 h-4 text-text-light flex-shrink-0"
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
                className="w-full px-4 py-3 text-sm font-medium text-rhosyn-red
                           hover:bg-gray-100 transition-colors duration-150
                           focus:outline-none focus:bg-gray-100"
              >
                View all {searchResults.length} results
              </button>
            </div>
          )}

          {searchResults.length <= 10 && searchResults.length > 5 && (
            <div className="border-t border-gray-200 bg-gray-50">
              <button
                onClick={handleViewAll}
                className="w-full px-4 py-2 text-xs text-text-muted
                           hover:text-rhosyn-red transition-colors duration-150
                           focus:outline-none"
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
