'use client';

import { useEffect, useState, useCallback } from 'react';
import { X, Search, Clock, Filter } from 'lucide-react';
import { useSearchStore } from '@/lib/stores/search';
import { useRouter } from 'next/navigation';
import type { Dog } from '@/lib/schemas/dog';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * SearchModal Component
 *
 * Features:
 * - Full-screen modal for mobile
 * - Recent searches (from localStorage)
 * - Advanced filters (sex, has pedigree)
 * - Search results inline
 */
export default function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const router = useRouter();
  const [localQuery, setLocalQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    sex: '' as '' | 'M' | 'F',
    isStudDog: false,
    isFemale: false,
  });

  const { searchResults, setQuery, setLoading, clearSearch, isLoading } = useSearchStore();

  // Load recent searches from localStorage
  useEffect(() => {
    if (isOpen) {
      const stored = localStorage.getItem('rhosyn-recent-searches');
      if (stored) {
        try {
          setRecentSearches(JSON.parse(stored).slice(0, 5));
        } catch (e) {
          console.error('Failed to parse recent searches:', e);
        }
      }
    }
  }, [isOpen]);

  // Save search to recent searches
  const saveToRecentSearches = useCallback((query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;

    const stored = localStorage.getItem('rhosyn-recent-searches');
    let recent: string[] = [];

    if (stored) {
      try {
        recent = JSON.parse(stored);
      } catch (e) {
        console.error('Failed to parse recent searches:', e);
      }
    }

    // Remove if already exists, then add to front
    recent = [trimmed, ...recent.filter((q) => q !== trimmed)].slice(0, 10);

    localStorage.setItem('rhosyn-recent-searches', JSON.stringify(recent));
    setRecentSearches(recent.slice(0, 5));
  }, []);

  // Handle search
  const handleSearch = useCallback(async (query: string) => {
    setLocalQuery(query);
    setQuery(query);

    if (!query.trim()) {
      clearSearch();
      return;
    }

    setLoading(true);
    saveToRecentSearches(query);

    try {
      const params = new URLSearchParams({ q: query });
      if (filters.sex) params.append('sex', filters.sex);
      if (filters.isStudDog) params.append('is_stud_dog', 'true');
      if (filters.isFemale) params.append('is_female', 'true');

      const response = await fetch(`/api/search?${params.toString()}`);

      if (!response.ok) {
        throw new Error('Search request failed');
      }

      const data = await response.json();
      useSearchStore.getState().setResults(data.results || []);
    } catch (error) {
      console.error('Search error:', error);
      useSearchStore.getState().setResults([]);
    } finally {
      setLoading(false);
    }
  }, [filters, setQuery, setLoading, clearSearch, saveToRecentSearches]);

  // Handle recent search click
  const handleRecentSearchClick = (query: string) => {
    handleSearch(query);
  };

  // Handle result click
  const handleResultClick = (dogName: string) => {
    const slug = dogName.toLowerCase().replace(/\s+/g, '-');
    router.push(`/dogs/${slug}`);
    onClose();
  };

  // Clear recent searches
  const handleClearRecent = () => {
    localStorage.removeItem('rhosyn-recent-searches');
    setRecentSearches([]);
  };

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm">
      <div className="absolute inset-0 overflow-y-auto">
        <div className="min-h-full bg-white lg:my-8 lg:mx-auto lg:max-w-3xl lg:rounded-lg lg:shadow-xl">
          {/* Header */}
          <div className="sticky top-0 z-10 bg-white border-b border-gray-200 p-4">
            <div className="flex items-center gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
                <input
                  type="text"
                  value={localQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="Search for a dog..."
                  autoFocus
                  className="w-full pl-10 pr-4 py-3 text-base border border-gray-300 rounded-md
                             focus:outline-none focus:ring-2 focus:ring-rhosyn-red focus:border-transparent"
                />
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                aria-label="Close search"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Filters Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="mt-3 flex items-center gap-2 text-sm text-text-secondary hover:text-rhosyn-red
                         transition-colors"
            >
              <Filter className="w-4 h-4" />
              <span>{showFilters ? 'Hide' : 'Show'} filters</span>
            </button>

            {/* Advanced Filters */}
            {showFilters && (
              <div className="mt-4 p-4 bg-gray-50 rounded-md space-y-3">
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Sex
                  </label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setFilters({ ...filters, sex: '' })}
                      className={`px-3 py-1.5 text-sm rounded ${
                        filters.sex === ''
                          ? 'bg-rhosyn-red text-white'
                          : 'bg-white border border-gray-300 text-text-secondary'
                      }`}
                    >
                      All
                    </button>
                    <button
                      onClick={() => setFilters({ ...filters, sex: 'M' })}
                      className={`px-3 py-1.5 text-sm rounded ${
                        filters.sex === 'M'
                          ? 'bg-rhosyn-red text-white'
                          : 'bg-white border border-gray-300 text-text-secondary'
                      }`}
                    >
                      Male
                    </button>
                    <button
                      onClick={() => setFilters({ ...filters, sex: 'F' })}
                      className={`px-3 py-1.5 text-sm rounded ${
                        filters.sex === 'F'
                          ? 'bg-rhosyn-red text-white'
                          : 'bg-white border border-gray-300 text-text-secondary'
                      }`}
                    >
                      Female
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.isStudDog}
                      onChange={(e) =>
                        setFilters({ ...filters, isStudDog: e.target.checked })
                      }
                      className="w-4 h-4 text-rhosyn-red rounded border-gray-300 focus:ring-rhosyn-red"
                    />
                    <span className="text-sm text-text-secondary">Stud dogs only</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.isFemale}
                      onChange={(e) =>
                        setFilters({ ...filters, isFemale: e.target.checked })
                      }
                      className="w-4 h-4 text-rhosyn-red rounded border-gray-300 focus:ring-rhosyn-red"
                    />
                    <span className="text-sm text-text-secondary">Breeding females only</span>
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-4">
            {/* Recent Searches */}
            {!localQuery && recentSearches.length > 0 && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-text-primary flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Recent searches
                  </h3>
                  <button
                    onClick={handleClearRecent}
                    className="text-xs text-text-muted hover:text-rhosyn-red transition-colors"
                  >
                    Clear
                  </button>
                </div>
                <div className="space-y-2">
                  {recentSearches.map((query, index) => (
                    <button
                      key={index}
                      onClick={() => handleRecentSearchClick(query)}
                      className="w-full text-left px-3 py-2 text-sm text-text-secondary
                                 hover:bg-rose-tint rounded transition-colors"
                    >
                      {query}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Search Results */}
            {localQuery && (
              <div>
                {isLoading ? (
                  <div className="text-center py-8 text-text-muted">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-rhosyn-red border-t-transparent rounded-full animate-spin" />
                      <span>Searching...</span>
                    </div>
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="text-center py-8 text-text-muted">
                    <p>No dogs found matching &quot;{localQuery}&quot;</p>
                    <p className="text-sm mt-1">Try a different name or spelling</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {searchResults.map((dog: Dog) => (
                      <button
                        key={dog.id}
                        onClick={() => handleResultClick(dog.name)}
                        className="w-full px-4 py-3 text-left bg-white border border-gray-200
                                   hover:border-rhosyn-red hover:bg-rose-tint rounded-md
                                   transition-all duration-150"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-text-primary">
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
                          </div>
                          <svg
                            className="w-5 h-5 text-text-light flex-shrink-0"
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
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
