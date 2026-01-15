import { create } from "zustand";
import { persist, devtools } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import type { Dog } from "@/lib/schemas/dog";

/**
 * Search Store State
 */
interface SearchState {
  searchQuery: string;
  searchResults: Dog[];
  isLoading: boolean;
}

/**
 * Search Store Actions
 */
interface SearchActions {
  setQuery: (query: string) => void;
  setResults: (results: Dog[]) => void;
  setLoading: (loading: boolean) => void;
  clearSearch: () => void;
}

/**
 * Search Store Type
 */
export type SearchStore = SearchState & SearchActions;

/**
 * Initial State
 */
const initialState: SearchState = {
  searchQuery: "",
  searchResults: [],
  isLoading: false,
};

/**
 * Search Store
 * Manages search query state, results, and loading status.
 * Persists search query to localStorage for better UX.
 */
export const useSearchStore = create<SearchStore>()(
  devtools(
    persist(
      immer((set) => ({
        ...initialState,

        /**
         * Set the search query
         */
        setQuery: (query: string) => {
          set((state) => {
            state.searchQuery = query;
          });
        },

        /**
         * Set the search results
         */
        setResults: (results: Dog[]) => {
          set((state) => {
            state.searchResults = results;
            state.isLoading = false;
          });
        },

        /**
         * Set the loading status
         */
        setLoading: (loading: boolean) => {
          set((state) => {
            state.isLoading = loading;
          });
        },

        /**
         * Clear all search state
         */
        clearSearch: () => {
          set((state) => {
            state.searchQuery = "";
            state.searchResults = [];
            state.isLoading = false;
          });
        },
      })),
      {
        name: "rhosyn-search",
        // Only persist search query, not results or loading state
        partialize: (state) => ({
          searchQuery: state.searchQuery,
        }),
      },
    ),
    { name: "SearchStore" },
  ),
);
