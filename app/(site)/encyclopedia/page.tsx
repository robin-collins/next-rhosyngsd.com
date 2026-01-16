import type { Metadata } from "next";
import { AlphabetNav } from "@/components/encyclopedia/AlphabetNav";
import {
  TermCard,
  type EncyclopediaTerm,
} from "@/components/encyclopedia/TermCard";
import { Search } from "lucide-react";

export const metadata: Metadata = {
  title: "Encyclopedia - German Shepherd Terminology",
  description:
    "Comprehensive glossary of German terminology, canine anatomy, breeding terms, and show titles for German Shepherd enthusiasts.",
  keywords: [
    "German Shepherd terminology",
    "canine anatomy",
    "dog breeding terms",
    "show titles",
    "German dog terms",
    "GSD glossary",
  ],
};

// Fetch encyclopedia terms at build time (SSG)
async function getEncyclopediaTerms(): Promise<{
  terms: EncyclopediaTerm[];
  availableLetters: string[];
}> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const response = await fetch(`${baseUrl}/api/encyclopedia?limit=500`, {
      next: { revalidate: 86400 }, // Revalidate every 24 hours
    });

    if (!response.ok) {
      console.error("Failed to fetch encyclopedia terms:", response.statusText);
      return { terms: [], availableLetters: [] };
    }

    const data = await response.json();
    return {
      terms: data.terms || [],
      availableLetters: data.availableLetters || [],
    };
  } catch (error) {
    console.error("Error fetching encyclopedia terms:", error);
    return { terms: [], availableLetters: [] };
  }
}

// Group terms by first letter
function groupTermsByLetter(
  terms: EncyclopediaTerm[],
): Map<string, EncyclopediaTerm[]> {
  const grouped = new Map<string, EncyclopediaTerm[]>();

  terms.forEach((term) => {
    const letter = term.term[0]?.toUpperCase() || "Z";
    if (!grouped.has(letter)) {
      grouped.set(letter, []);
    }
    const group = grouped.get(letter);
    if (group) {
      group.push(term);
    }
  });

  // Sort each group alphabetically
  grouped.forEach((group) => {
    group.sort((a, b) => a.term.localeCompare(b.term));
  });

  return grouped;
}

export default async function EncyclopediaPage() {
  const { terms, availableLetters } = await getEncyclopediaTerms();
  const groupedTerms = groupTermsByLetter(terms);

  // Sort letters alphabetically
  const sortedLetters = Array.from(groupedTerms.keys()).sort();

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900">
      {/* Header */}
      <div className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <h1 className="mb-4 text-4xl font-bold text-zinc-900 dark:text-zinc-50">
            Encyclopedia
          </h1>
          <p className="mb-6 text-lg text-zinc-600 dark:text-zinc-400">
            Comprehensive glossary of German terminology, canine anatomy,
            breeding terms, and show titles.
          </p>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              placeholder="Search terms..."
              className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-3 pr-4 pl-12 text-zinc-900 placeholder:text-zinc-500 focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50 dark:placeholder:text-zinc-600 dark:focus:border-zinc-700 dark:focus:ring-zinc-800"
              aria-label="Search encyclopedia terms"
            />
          </div>

          {/* Category Filter Pills */}
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-zinc-50 dark:text-zinc-900">
              All Terms
            </button>
            <button className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900">
              German Terminology
            </button>
            <button className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900">
              Canine Anatomy
            </button>
            <button className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900">
              Breeding Terms
            </button>
            <button className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900">
              Show & Titles
            </button>
          </div>

          {/* Stats */}
          <div className="mt-6 flex items-center gap-4 text-sm text-zinc-600 dark:text-zinc-400">
            <span>
              <strong className="font-semibold text-zinc-900 dark:text-zinc-50">
                {terms.length}
              </strong>{" "}
              terms
            </span>
            <span>•</span>
            <span>
              <strong className="font-semibold text-zinc-900 dark:text-zinc-50">
                {availableLetters.length}
              </strong>{" "}
              letters
            </span>
          </div>
        </div>
      </div>

      {/* Alphabet Navigation */}
      <AlphabetNav availableLetters={availableLetters} />

      {/* Terms by Letter */}
      <div className="mx-auto max-w-6xl px-6 py-12">
        {sortedLetters.length === 0 ? (
          <div className="rounded-lg border border-zinc-200 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-zinc-600 dark:text-zinc-400">
              No encyclopedia terms found. Terms will appear here once added
              through the admin panel.
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            {sortedLetters.map((letter) => (
              <section key={letter} id={`letter-${letter}`}>
                <h2 className="mb-6 text-3xl font-bold text-zinc-900 dark:text-zinc-50">
                  {letter}
                </h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {groupedTerms.get(letter)!.map((term) => (
                    <TermCard key={term.id} term={term} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
