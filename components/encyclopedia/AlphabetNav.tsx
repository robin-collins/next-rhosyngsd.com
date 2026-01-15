"use client";

import { useEffect, useState } from "react";

interface AlphabetNavProps {
  availableLetters: string[];
  onLetterClick?: (letter: string) => void;
  currentLetter?: string | null;
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export function AlphabetNav({
  availableLetters,
  onLetterClick,
  currentLetter,
}: AlphabetNavProps) {
  const [activeLetters, setActiveLetters] = useState<Set<string>>(new Set());

  useEffect(() => {
    setActiveLetters(new Set(availableLetters.map((l) => l.toUpperCase())));
  }, [availableLetters]);

  const handleLetterClick = (letter: string) => {
    if (activeLetters.has(letter)) {
      if (onLetterClick) {
        onLetterClick(letter);
      } else {
        // Scroll to the letter section
        const element = document.getElementById(`letter-${letter}`);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    }
  };

  return (
    <nav
      className="sticky top-0 z-10 border-b border-zinc-200 bg-white/95 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/95"
      aria-label="Alphabet navigation"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2 px-4 py-4">
        {ALPHABET.map((letter) => {
          const isActive = activeLetters.has(letter);
          const isCurrent = currentLetter?.toUpperCase() === letter;

          return (
            <button
              key={letter}
              onClick={() => handleLetterClick(letter)}
              disabled={!isActive}
              className={`flex h-8 w-8 items-center justify-center rounded text-sm font-medium transition-all ${
                isCurrent
                  ? "bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900"
                  : isActive
                    ? "bg-zinc-100 text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                    : "cursor-not-allowed text-zinc-300 dark:text-zinc-700"
              }`}
              aria-label={`Jump to letter ${letter}`}
              aria-current={isCurrent ? "true" : undefined}
            >
              {letter}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
