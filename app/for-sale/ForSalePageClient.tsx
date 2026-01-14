'use client';

import React, { useEffect, useState } from 'react';
import { ForSaleCard, type ForSaleListing } from '@/components/for-sale/ForSaleCard';

type CategoryFilter = 'all' | 'puppy' | 'young' | 'adult';

interface ForSaleData {
  listings: ForSaleListing[];
  categorized: {
    all: ForSaleListing[];
    puppies: ForSaleListing[];
    young: ForSaleListing[];
    adults: ForSaleListing[];
    counts: {
      all: number;
      puppies: number;
      young: number;
      adults: number;
    };
  };
  category: string;
  status: string;
}

export function ForSalePageClient() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');
  const [data, setData] = useState<ForSaleData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch for-sale listings
  useEffect(() => {
    const fetchListings = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/for-sale?category=${selectedCategory}&status=available`);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Failed to fetch listings');
        }

        setData(result);
        setError(null);
      } catch (err) {
        console.error('Error fetching for-sale listings:', err);
        setError(err instanceof Error ? err.message : 'Failed to load listings');
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, [selectedCategory]);

  const categories = [
    { id: 'all' as CategoryFilter, label: 'All Available', count: data?.categorized.counts.all || 0 },
    { id: 'puppy' as CategoryFilter, label: 'Puppies', count: data?.categorized.counts.puppies || 0 },
    { id: 'young' as CategoryFilter, label: 'Young Adults', count: data?.categorized.counts.young || 0 },
    { id: 'adult' as CategoryFilter, label: 'Trained Adults', count: data?.categorized.counts.adults || 0 },
  ];

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-rhosyn-red to-rhosyn-rose text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="text-center">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold mb-4">
              German Shepherd Puppies & Dogs for Sale
            </h1>
            <p className="text-lg sm:text-xl text-white/90 max-w-3xl mx-auto mb-8">
              Find your perfect companion from Rhosyn German Shepherds.
              All our dogs come from champion bloodlines with comprehensive health testing.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/contact"
                className="
                  inline-flex items-center justify-center
                  px-8 py-4
                  bg-white text-rhosyn-red
                  font-bold text-lg
                  rounded-lg
                  transition-all duration-300
                  hover:bg-zinc-100 hover:shadow-lg
                "
              >
                Contact Us
              </a>
              <a
                href="#available"
                className="
                  inline-flex items-center justify-center
                  px-8 py-4
                  bg-transparent text-white
                  font-bold text-lg
                  border-2 border-white
                  rounded-lg
                  transition-all duration-300
                  hover:bg-white/10
                "
              >
                View Available Dogs
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" id="available">
        {/* Category Filters */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mb-4">
            Browse by Category
          </h2>
          <div className="flex flex-wrap gap-3">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`
                  px-6 py-3
                  font-semibold text-sm
                  rounded-lg
                  transition-all duration-300
                  ${
                    selectedCategory === category.id
                      ? 'bg-rhosyn-red text-white shadow-md'
                      : 'bg-white text-zinc-700 border border-zinc-300 hover:border-rhosyn-red hover:text-rhosyn-red dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
                  }
                `}
              >
                {category.label}
                {category.count > 0 && (
                  <span
                    className={`
                      ml-2 px-2 py-0.5 rounded-full text-xs font-bold
                      ${
                        selectedCategory === category.id
                          ? 'bg-white/20'
                          : 'bg-zinc-200 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-300'
                      }
                    `}
                  >
                    {category.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-16">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-zinc-300 border-t-rhosyn-red"></div>
            <p className="mt-4 text-zinc-600 dark:text-zinc-400">Loading available dogs...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 dark:bg-red-900/20 dark:border-red-800">
            <div className="flex items-start gap-3">
              <svg
                className="w-6 h-6 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5"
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
                <h3 className="font-semibold text-red-900 dark:text-red-200">
                  Error Loading Listings
                </h3>
                <p className="text-sm text-red-700 dark:text-red-300 mt-1">{error}</p>
                {error.includes('PayloadCMS') && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-2">
                    Note: PayloadCMS integration is pending. Please contact us directly for available dogs.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Listings Grid */}
        {!loading && !error && data && (
          <>
            {data.listings.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-lg border border-zinc-200 dark:bg-zinc-800 dark:border-zinc-700">
                <svg
                  className="w-16 h-16 text-zinc-400 dark:text-zinc-600 mx-auto mb-4"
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
                <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50 mb-2">
                  No Dogs Available
                </h3>
                <p className="text-zinc-600 dark:text-zinc-400 mb-6">
                  There are currently no {selectedCategory !== 'all' ? categories.find(c => c.id === selectedCategory)?.label.toLowerCase() : 'dogs'} available for sale.
                </p>
                <a
                  href="/contact"
                  className="
                    inline-flex items-center justify-center
                    px-6 py-3
                    bg-rhosyn-red text-white
                    font-semibold
                    rounded-lg
                    transition-all duration-300
                    hover:bg-rhosyn-red/90 hover:shadow-md
                  "
                >
                  Contact Us for Future Availability
                </a>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.listings.map((listing, index) => (
                  <ForSaleCard
                    key={listing.id}
                    listing={listing}
                    priority={index < 3}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* Application Info Section */}
        <div className="mt-16 bg-white rounded-lg border border-zinc-200 p-8 dark:bg-zinc-800 dark:border-zinc-700">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mb-4">
            How to Apply
          </h2>
          <div className="prose prose-zinc dark:prose-invert max-w-none">
            <p className="text-zinc-600 dark:text-zinc-400 mb-4">
              We carefully match our puppies and dogs with the right families. Here is how the process works:
            </p>
            <ol className="space-y-3 text-zinc-700 dark:text-zinc-300">
              <li>
                <strong>Contact Us:</strong> Use our contact form or call us to express your interest in a specific dog or to be added to our waiting list.
              </li>
              <li>
                <strong>Phone Consultation:</strong> We will have a conversation about your lifestyle, experience, and what you are looking for in a German Shepherd.
              </li>
              <li>
                <strong>Meet & Greet:</strong> Visit us to meet the dog in person and see our facilities.
              </li>
              <li>
                <strong>Reservation:</strong> Once we have agreed on a match, you can reserve your dog with a deposit.
              </li>
              <li>
                <strong>Take Home:</strong> After final preparations and paperwork, take your new companion home!
              </li>
            </ol>
            <div className="mt-6 p-4 bg-zinc-50 rounded-lg dark:bg-zinc-900">
              <p className="text-sm text-zinc-700 dark:text-zinc-300 mb-2">
                <strong>What is Included:</strong>
              </p>
              <ul className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                <li>• 5-generation pedigree certificate</li>
                <li>• Health certificates and vaccination records</li>
                <li>• Microchip registration</li>
                <li>• Comprehensive health guarantee</li>
                <li>• Lifetime breeder support</li>
                <li>• Puppy starter pack (food, toys, care guide)</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Contact CTA */}
        <div className="mt-8 text-center">
          <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-4">
            Questions about available dogs or want to join our waiting list?
          </p>
          <a
            href="/contact"
            className="
              inline-flex items-center justify-center
              px-8 py-4
              bg-rhosyn-red text-white
              font-bold text-lg
              rounded-lg
              transition-all duration-300
              hover:bg-rhosyn-red/90 hover:shadow-lg
            "
          >
            Get in Touch
          </a>
        </div>
      </div>
    </div>
  );
}
