"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Search, X, Loader2 } from "lucide-react";
import { useSearchStore } from "@/lib/stores/search";
import { useRouter } from "next/navigation";
import type { Dog } from "@/lib/schemas/dog";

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
  const [localQuery, setLocalQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const { searchQuery, isLoading, setQuery, setLoading, clearSearch } =
    useSearchStore();

  // Debounce timer
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  // Handle input change with debouncing
  const handleInputChange = useCallback(
    (value: string) => {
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
    },
    [setQuery, setLoading, clearSearch],
  );

  // Fetch search results from API
  const fetchSearchResults = async (query: string) => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/search?q=${encodeURIComponent(query)}`,
      );

      if (!response.ok) {
        throw new Error("Search request failed");
      }

      const data = await response.json();
      useSearchStore.getState().setResults(data.results || []);

      if (onResultsOpen && data.results.length > 0) {
        onResultsOpen();
      }
    } catch (error) {
      console.error("Search error:", error);
      useSearchStore.getState().setResults([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle clear button
  const handleClear = useCallback(() => {
    setLocalQuery("");
    clearSearch();
    if (onResultsClose) {
      onResultsClose();
    }
    inputRef.current?.focus();
  }, [clearSearch, onResultsClose]);

  // Keyboard shortcut: Cmd/Ctrl+K to focus
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }

      // Escape to clear and blur
      if (e.key === "Escape" && isFocused) {
        handleClear();
        inputRef.current?.blur();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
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
        <div className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2">
          {isLoading ? (
            <Loader2 className="text-text-muted h-4 w-4 animate-spin" />
          ) : (
            <Search className="text-text-muted h-4 w-4" />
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
          className="focus:ring-rhosyn-red placeholder:text-text-muted w-full rounded-md border border-gray-300 py-2 pr-10 pl-10 text-sm transition-all duration-200 focus:border-transparent focus:ring-2 focus:outline-none"
          aria-label="Search dogs"
        />

        {/* Clear Button */}
        {localQuery && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 transition-colors duration-200 hover:bg-gray-100"
            aria-label="Clear search"
          >
            <X className="text-text-muted h-4 w-4" />
          </button>
        )}
      </div>

      {/* Keyboard shortcut hint */}
      <div className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2">
        {!localQuery && !isFocused && (
          <kbd className="text-text-light hidden rounded border border-gray-200 bg-gray-100 px-2 py-1 font-mono text-xs lg:inline-block">
            ⌘K
          </kbd>
        )}
      </div>
    </div>
  );
}
