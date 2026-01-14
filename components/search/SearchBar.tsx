'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Search, X, Loader2 } from 'lucide-react';
import { useSearchStore } from '@/lib/stores/search';
import { useRouter } from 'next/navigation';
import type { Dog } from '@/lib/schemas/dog';

interface SearchBarProps {
  onResultsOpen?: () => void;
  onResultsClose?: () => void;
  showResults?: boolean;
}

/**
 * SearchBar Component
 *
 * Features:
 * - Debounced input (300ms)
 * - Search icon with loading spinner
 * - Clear button
 * - Keyboard shortcuts (Cmd/Ctrl+K to focus)
 * - Opens dropdown results
 */
export default function SearchBar({
  onResultsOpen,
  onResultsClose,
  showResults = true,
}: SearchBarProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [localQuery, setLocalQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const { searchQuery, isLoading, setQuery, setLoading, clearSearch } = useSearchStore();

  // Debounce timer
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  // Handle input change with debouncing
  const handleInputChange = useCallback((value: string) => {
    setLocalQuery(value);

    // Clear existing timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    // Set loading state immediately if value is not empty
    if (value.trim()) {
      setLoading(true);
    }

    // Debounce the actual search
    debounceTimer.current = setTimeout(() => {
      setQuery(value);

      // Fetch search results
      if (value.trim()) {
        fetchSearchResults(value.trim());
      } else {
        clearSearch();
      }
    }, 300);
  }, [setQuery, setLoading, clearSearch]);

  // Fetch search results from API
  const fetchSearchResults = async (query: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);

      if (!response.ok) {
        throw new Error('Search request failed');
      }

      const data = await response.json();
      useSearchStore.getState().setResults(data.results || []);

      if (onResultsOpen && data.results.length > 0) {
        onResultsOpen();
      }
    } catch (error) {
      console.error('Search error:', error);
      useSearchStore.getState().setResults([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle clear button
  const handleClear = useCallback(() => {
    setLocalQuery('');
    clearSearch();
    if (onResultsClose) {
      onResultsClose();
    }
    inputRef.current?.focus();
  }, [clearSearch, onResultsClose]);

  // Keyboard shortcut: Cmd/Ctrl+K to focus
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }

      // Escape to clear and blur
      if (e.key === 'Escape' && isFocused) {
        handleClear();
        inputRef.current?.blur();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleClear, isFocused]);

  // Sync local state with store on mount
  useEffect(() => {
    setLocalQuery(searchQuery);
  }, [searchQuery]);

  // Handle focus
  const handleFocus = () => {
    setIsFocused(true);
    if (localQuery.trim() && onResultsOpen) {
      onResultsOpen();
    }
  };

  // Handle blur
  const handleBlur = () => {
    setIsFocused(false);
    // Delay to allow click on results
    setTimeout(() => {
      if (onResultsClose && !localQuery.trim()) {
        onResultsClose();
      }
    }, 200);
  };

  return (
    <div className="relative w-full max-w-md">
      <div className="relative">
        {/* Search Icon or Loading Spinner */}
        <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
          {isLoading ? (
            <Loader2 className="w-4 h-4 text-text-muted animate-spin" />
          ) : (
            <Search className="w-4 h-4 text-text-muted" />
          )}
        </div>

        {/* Search Input */}
        <input
          ref={inputRef}
          type="text"
          value={localQuery}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder="Search dogs... (⌘K)"
          className="w-full pl-10 pr-10 py-2 text-sm border border-gray-300 rounded-md
                     focus:outline-none focus:ring-2 focus:ring-rhosyn-red focus:border-transparent
                     placeholder:text-text-muted transition-all duration-200"
          aria-label="Search dogs"
        />

        {/* Clear Button */}
        {localQuery && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100
                       rounded-full transition-colors duration-200"
            aria-label="Clear search"
          >
            <X className="w-4 h-4 text-text-muted" />
          </button>
        )}
      </div>

      {/* Keyboard shortcut hint */}
      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
        {!localQuery && !isFocused && (
          <kbd className="hidden lg:inline-block px-2 py-1 text-xs font-mono text-text-light
                         bg-gray-100 border border-gray-200 rounded">
            ⌘K
          </kbd>
        )}
      </div>
    </div>
  );
}
