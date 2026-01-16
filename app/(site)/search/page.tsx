"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, ArrowUpDown } from "lucide-react";
import Link from "next/link";
import type { Dog } from "@/lib/schemas/dog";

/**
 * Search Results Page
 *
 * Features:
 * - Display all matches with pagination
 * - Filter/sort options
 * - Query persistence in URL
 * - Responsive layout
 */
function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [results, setResults] = useState<Dog[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    sex: searchParams.get("sex") || "",
    isStudDog: searchParams.get("is_stud_dog") === "true",
    isFemale: searchParams.get("is_female") === "true",
  });
  const [sortBy, setSortBy] = useState<"relevance" | "name" | "date">(
    "relevance",
  );

  const query = searchParams.get("q") || "";
  const resultsPerPage = 20;

  // Fetch search results
  useEffect(() => {
    const fetchResults = async () => {
      if (!query.trim()) return;

      setIsLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({ q: query, limit: "100" });
        if (filters.sex) params.append("sex", filters.sex);
        if (filters.isStudDog) params.append("is_stud_dog", "true");
        if (filters.isFemale) params.append("is_female", "true");

        const response = await fetch(`/api/search?${params.toString()}`);

        if (!response.ok) {
          throw new Error("Search request failed");
        }

        const data = await response.json();
        setResults(data.results || []);
      } catch (err) {
        console.error("Search error:", err);
        setError("Failed to load search results. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchResults();
  }, [query, filters]);

  // Sort results
  const sortedResults = [...results].sort((a, b) => {
    switch (sortBy) {
      case "name":
        return a.name.localeCompare(b.name);
      case "date":
        if (!a.date_of_birth || !b.date_of_birth) return 0;
        return (
          new Date(b.date_of_birth).getTime() -
          new Date(a.date_of_birth).getTime()
        );
      case "relevance":
      default:
        return 0; // Already sorted by relevance from API
    }
  });

  // Paginate results
  const totalPages = Math.ceil(sortedResults.length / resultsPerPage);
  const paginatedResults = sortedResults.slice(
    (page - 1) * resultsPerPage,
    page * resultsPerPage,
  );

  // Update URL with filters
  const updateFilters = (newFilters: typeof filters) => {
    setFilters(newFilters);
    const params = new URLSearchParams({ q: query });
    if (newFilters.sex) params.append("sex", newFilters.sex);
    if (newFilters.isStudDog) params.append("is_stud_dog", "true");
    if (newFilters.isFemale) params.append("is_female", "true");
    router.push(`/search?${params.toString()}`);
  };

  if (!query) {
    return (
      <div className="min-h-screen pt-32 pb-16">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <Search className="text-text-muted mx-auto mb-4 h-16 w-16" />
            <h1 className="font-display text-text-primary mb-4 text-4xl font-semibold">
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
          <h1 className="font-display text-text-primary mb-2 text-4xl font-semibold">
            Search Results
          </h1>
          <p className="text-text-secondary">
            {isLoading ? (
              "Searching..."
            ) : (
              <>
                {results.length} result{results.length !== 1 ? "s" : ""} for
                &quot;{query}&quot;
              </>
            )}
          </p>
        </div>

        {/* Filters and Sort */}
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => updateFilters({ ...filters, sex: "" })}
              className={`rounded px-3 py-1.5 text-sm transition-colors ${
                filters.sex === ""
                  ? "bg-rhosyn-red text-white"
                  : "text-text-secondary hover:border-rhosyn-red border border-gray-300 bg-white"
              }`}
            >
              All
            </button>
            <button
              onClick={() => updateFilters({ ...filters, sex: "M" })}
              className={`rounded px-3 py-1.5 text-sm transition-colors ${
                filters.sex === "M"
                  ? "bg-rhosyn-red text-white"
                  : "text-text-secondary hover:border-rhosyn-red border border-gray-300 bg-white"
              }`}
            >
              Male
            </button>
            <button
              onClick={() => updateFilters({ ...filters, sex: "F" })}
              className={`rounded px-3 py-1.5 text-sm transition-colors ${
                filters.sex === "F"
                  ? "bg-rhosyn-red text-white"
                  : "text-text-secondary hover:border-rhosyn-red border border-gray-300 bg-white"
              }`}
            >
              Female
            </button>
            <button
              onClick={() =>
                updateFilters({ ...filters, isStudDog: !filters.isStudDog })
              }
              className={`rounded px-3 py-1.5 text-sm transition-colors ${
                filters.isStudDog
                  ? "bg-rhosyn-red text-white"
                  : "text-text-secondary hover:border-rhosyn-red border border-gray-300 bg-white"
              }`}
            >
              Stud Dogs
            </button>
            <button
              onClick={() =>
                updateFilters({ ...filters, isFemale: !filters.isFemale })
              }
              className={`rounded px-3 py-1.5 text-sm transition-colors ${
                filters.isFemale
                  ? "bg-rhosyn-red text-white"
                  : "text-text-secondary hover:border-rhosyn-red border border-gray-300 bg-white"
              }`}
            >
              Breeding Females
            </button>
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2">
            <ArrowUpDown className="text-text-muted h-4 w-4" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="focus:ring-rhosyn-red rounded border border-gray-300 px-3 py-1.5 text-sm focus:ring-2 focus:outline-none"
            >
              <option value="relevance">Relevance</option>
              <option value="name">Name (A-Z)</option>
              <option value="date">Birth Date</option>
            </select>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="py-16 text-center">
            <div className="text-text-muted inline-flex items-center gap-3">
              <div className="border-rhosyn-red h-6 w-6 animate-spin rounded-full border-2 border-t-transparent" />
              <span>Searching...</span>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* No Results */}
        {!isLoading && !error && results.length === 0 && (
          <div className="py-16 text-center">
            <Search className="text-text-muted mx-auto mb-4 h-16 w-16" />
            <h2 className="font-display text-text-primary mb-2 text-2xl font-semibold">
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
            <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {paginatedResults.map((dog) => (
                <Link
                  key={dog.id}
                  href={`/dogs/${dog.name.toLowerCase().replace(/\s+/g, "-")}`}
                  className="hover:border-rhosyn-red rounded-md border border-gray-200 bg-white p-6 transition-all duration-200 hover:shadow-md"
                >
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <h3 className="font-display text-text-primary text-xl font-semibold">
                      {dog.name}
                    </h3>
                    {dog.sex && (
                      <span
                        className={`flex-shrink-0 rounded px-2 py-1 text-xs ${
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
                    <p className="text-text-muted mb-2 text-sm">
                      Reg: {dog.registration_number}
                    </p>
                  )}

                  {dog.date_of_birth && (
                    <p className="text-text-secondary mb-3 text-sm">
                      Born:{" "}
                      {new Date(dog.date_of_birth).toLocaleDateString("en-GB", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  )}

                  {(dog.titles || dog.grade) && (
                    <div className="mb-3 flex flex-wrap gap-2">
                      {dog.titles && <span className="tag">{dog.titles}</span>}
                      {dog.grade && (
                        <span className="tag tag-health">{dog.grade}</span>
                      )}
                    </div>
                  )}

                  <div className="text-rhosyn-red hover:text-rhosyn-crimson flex items-center gap-1 text-sm">
                    <span>View details</span>
                    <svg
                      className="h-4 w-4"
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
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="rounded border border-gray-300 px-4 py-2 text-sm transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>

                <div className="flex gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(
                      (p) =>
                        p === 1 ||
                        p === totalPages ||
                        (p >= page - 2 && p <= page + 2),
                    )
                    .map((p, i, arr) => (
                      <>
                        {i > 0 && arr[i - 1] !== p - 1 && (
                          <span
                            key={`ellipsis-${p}`}
                            className="text-text-muted px-2 py-2"
                          >
                            ...
                          </span>
                        )}
                        <button
                          key={p}
                          onClick={() => setPage(p)}
                          className={`rounded px-4 py-2 text-sm transition-colors ${
                            p === page
                              ? "bg-rhosyn-red text-white"
                              : "border border-gray-300 hover:bg-gray-50"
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
                  className="rounded border border-gray-300 px-4 py-2 text-sm transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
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

function SearchLoading() {
  return (
    <div className="min-h-screen pt-32 pb-16">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-text-muted inline-flex items-center gap-3">
            <div className="border-rhosyn-red h-6 w-6 animate-spin rounded-full border-2 border-t-transparent" />
            <span>Loading search...</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchLoading />}>
      <SearchContent />
    </Suspense>
  );
}
