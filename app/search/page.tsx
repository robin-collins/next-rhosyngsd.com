'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, ArrowUpDown } from 'lucide-react';
import Link from 'next/link';
import type { Dog } from '@/lib/schemas/dog';

/**
 * Search Results Page
 *
 * Features:
 * - Display all matches with pagination
 * - Filter/sort options
 * - Query persistence in URL
 * - Responsive layout
 */
export default function SearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [results, setResults] = useState<Dog[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    sex: searchParams.get('sex') || '',
    isStudDog: searchParams.get('is_stud_dog') === 'true',
    isFemale: searchParams.get('is_female') === 'true',
  });
  const [sortBy, setSortBy] = useState<'relevance' | 'name' | 'date'>('relevance');

  const query = searchParams.get('q') || '';
  const resultsPerPage = 20;

  // Fetch search results
  useEffect(() => {
    const fetchResults = async () => {
      if (!query.trim()) return;

      setIsLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({ q: query, limit: '100' });
        if (filters.sex) params.append('sex', filters.sex);
        if (filters.isStudDog) params.append('is_stud_dog', 'true');
        if (filters.isFemale) params.append('is_female', 'true');

        const response = await fetch(`/api/search?${params.toString()}`);

        if (!response.ok) {
          throw new Error('Search request failed');
        }

        const data = await response.json();
        setResults(data.results || []);
      } catch (err) {
        console.error('Search error:', err);
        setError('Failed to load search results. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchResults();
  }, [query, filters]);

  // Sort results
  const sortedResults = [...results].sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.name.localeCompare(b.name);
      case 'date':
        if (!a.date_of_birth || !b.date_of_birth) return 0;
        return new Date(b.date_of_birth).getTime() - new Date(a.date_of_birth).getTime();
      case 'relevance':
      default:
        return 0; // Already sorted by relevance from API
    }
  });

  // Paginate results
  const totalPages = Math.ceil(sortedResults.length / resultsPerPage);
  const paginatedResults = sortedResults.slice(
    (page - 1) * resultsPerPage,
    page * resultsPerPage
  );

  // Update URL with filters
  const updateFilters = (newFilters: typeof filters) => {
    setFilters(newFilters);
    const params = new URLSearchParams({ q: query });
    if (newFilters.sex) params.append('sex', newFilters.sex);
    if (newFilters.isStudDog) params.append('is_stud_dog', 'true');
    if (newFilters.isFemale) params.append('is_female', 'true');
    router.push(`/search?${params.toString()}`);
  };

  if (!query) {
    return (
      <div className="min-h-screen pt-32 pb-16">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <Search className="w-16 h-16 text-text-muted mx-auto mb-4" />
            <h1 className="font-display text-4xl font-semibold text-text-primary mb-4">
              Search Dogs
            </h1>
            <p className="text-text-secondary mb-8">
              Use the search bar in the header to find dogs in our database
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-16">
      <div className="container">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-4xl font-semibold text-text-primary mb-2">
            Search Results
          </h1>
          <p className="text-text-secondary">
            {isLoading ? (
              'Searching...'
            ) : (
              <>
                {results.length} result{results.length !== 1 ? 's' : ''} for &quot;{query}&quot;
              </>
            )}
          </p>
        </div>

        {/* Filters and Sort */}
        <div className="mb-8 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => updateFilters({ ...filters, sex: '' })}
              className={`px-3 py-1.5 text-sm rounded transition-colors ${
                filters.sex === ''
                  ? 'bg-rhosyn-red text-white'
                  : 'bg-white border border-gray-300 text-text-secondary hover:border-rhosyn-red'
              }`}
            >
              All
            </button>
            <button
              onClick={() => updateFilters({ ...filters, sex: 'M' })}
              className={`px-3 py-1.5 text-sm rounded transition-colors ${
                filters.sex === 'M'
                  ? 'bg-rhosyn-red text-white'
                  : 'bg-white border border-gray-300 text-text-secondary hover:border-rhosyn-red'
              }`}
            >
              Male
            </button>
            <button
              onClick={() => updateFilters({ ...filters, sex: 'F' })}
              className={`px-3 py-1.5 text-sm rounded transition-colors ${
                filters.sex === 'F'
                  ? 'bg-rhosyn-red text-white'
                  : 'bg-white border border-gray-300 text-text-secondary hover:border-rhosyn-red'
              }`}
            >
              Female
            </button>
            <button
              onClick={() =>
                updateFilters({ ...filters, isStudDog: !filters.isStudDog })
              }
              className={`px-3 py-1.5 text-sm rounded transition-colors ${
                filters.isStudDog
                  ? 'bg-rhosyn-red text-white'
                  : 'bg-white border border-gray-300 text-text-secondary hover:border-rhosyn-red'
              }`}
            >
              Stud Dogs
            </button>
            <button
              onClick={() =>
                updateFilters({ ...filters, isFemale: !filters.isFemale })
              }
              className={`px-3 py-1.5 text-sm rounded transition-colors ${
                filters.isFemale
                  ? 'bg-rhosyn-red text-white'
                  : 'bg-white border border-gray-300 text-text-secondary hover:border-rhosyn-red'
              }`}
            >
              Breeding Females
            </button>
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-text-muted" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded
                         focus:outline-none focus:ring-2 focus:ring-rhosyn-red"
            >
              <option value="relevance">Relevance</option>
              <option value="name">Name (A-Z)</option>
              <option value="date">Birth Date</option>
            </select>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-16">
            <div className="inline-flex items-center gap-3 text-text-muted">
              <div className="w-6 h-6 border-2 border-rhosyn-red border-t-transparent rounded-full animate-spin" />
              <span>Searching...</span>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 text-red-700">
            {error}
          </div>
        )}

        {/* No Results */}
        {!isLoading && !error && results.length === 0 && (
          <div className="text-center py-16">
            <Search className="w-16 h-16 text-text-muted mx-auto mb-4" />
            <h2 className="font-display text-2xl font-semibold text-text-primary mb-2">
              No results found
            </h2>
            <p className="text-text-secondary">
              Try adjusting your search query or filters
            </p>
          </div>
        )}

        {/* Results Grid */}
        {!isLoading && !error && paginatedResults.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {paginatedResults.map((dog) => (
                <Link
                  key={dog.id}
                  href={`/dogs/${dog.name.toLowerCase().replace(/\s+/g, '-')}`}
                  className="bg-white border border-gray-200 rounded-md p-6
                             hover:border-rhosyn-red hover:shadow-md transition-all duration-200"
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <h3 className="font-display text-xl font-semibold text-text-primary">
                      {dog.name}
                    </h3>
                    {dog.sex && (
                      <span
                        className={`text-xs px-2 py-1 rounded flex-shrink-0 ${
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
                    <p className="text-sm text-text-muted mb-2">
                      Reg: {dog.registration_number}
                    </p>
                  )}

                  {dog.date_of_birth && (
                    <p className="text-sm text-text-secondary mb-3">
                      Born:{' '}
                      {new Date(dog.date_of_birth).toLocaleDateString('en-GB', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  )}

                  {(dog.titles || dog.grade) && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {dog.titles && (
                        <span className="tag">{dog.titles}</span>
                      )}
                      {dog.grade && (
                        <span className="tag tag-health">{dog.grade}</span>
                      )}
                    </div>
                  )}

                  <div className="text-sm text-rhosyn-red hover:text-rhosyn-crimson flex items-center gap-1">
                    <span>View details</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 text-sm border border-gray-300 rounded
                             disabled:opacity-50 disabled:cursor-not-allowed
                             hover:bg-gray-50 transition-colors"
                >
                  Previous
                </button>

                <div className="flex gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(
                      (p) =>
                        p === 1 ||
                        p === totalPages ||
                        (p >= page - 2 && p <= page + 2)
                    )
                    .map((p, i, arr) => (
                      <>
                        {i > 0 && arr[i - 1] !== p - 1 && (
                          <span key={`ellipsis-${p}`} className="px-2 py-2 text-text-muted">
                            ...
                          </span>
                        )}
                        <button
                          key={p}
                          onClick={() => setPage(p)}
                          className={`px-4 py-2 text-sm rounded transition-colors ${
                            p === page
                              ? 'bg-rhosyn-red text-white'
                              : 'border border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {p}
                        </button>
                      </>
                    ))}
                </div>

                <button
                  onClick={() => setPage(Math.min(totalPages, page + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 text-sm border border-gray-300 rounded
                             disabled:opacity-50 disabled:cursor-not-allowed
                             hover:bg-gray-50 transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
