"use client";

/**
 * FAQAccordion Component
 * Displays FAQ categories with expandable question/answer entries
 *
 * Features:
 * - Smooth expand/collapse animations
 * - One question open at a time per category
 * - Keyboard accessible (Enter/Space to toggle)
 * - Rich text answer rendering
 */

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

interface FAQEntry {
  id: string | number;
  question: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  answer: any; // Lexical rich text JSON structure
  order: number;
}

interface FAQCategory {
  id: string | number;
  name: string;
  slug: string;
  description?: string;
  order: number;
  entries: FAQEntry[];
}

interface FAQAccordionProps {
  categories: FAQCategory[];
}

/**
 * Render Lexical rich text content
 * This is a simple renderer for basic text content
 * For more complex content, you may need a proper Lexical renderer
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const renderAnswer = (answer: any): React.ReactNode => {
  if (!answer) return null;

  // If answer is a Lexical JSON structure
  if (answer.root && answer.root.children) {
    return (
      <div className="prose prose-sm max-w-none">
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        {answer.root.children.map((node: any, index: number) => {
          if (node.type === "paragraph") {
            return (
              <p key={index} className="mb-3 last:mb-0">
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {node.children?.map((child: any, childIndex: number) => {
                  if (child.type === "text") {
                    let text = child.text;

                    if (child.format) {
                      if (child.format & 1)
                        text = <strong key={childIndex}>{text}</strong>;
                      if (child.format & 2)
                        text = <em key={childIndex}>{text}</em>;
                    }

                    return (
                      <React.Fragment key={childIndex}>{text}</React.Fragment>
                    );
                  }
                  return null;
                })}
              </p>
            );
          }
          return null;
        })}
      </div>
    );
  }

  // Fallback: render as string
  if (typeof answer === "string") {
    return <p className="text-zinc-700 dark:text-zinc-300">{answer}</p>;
  }

  return (
    <p className="text-zinc-700 dark:text-zinc-300">{JSON.stringify(answer)}</p>
  );
};

const CategoryAccordion: React.FC<{ category: FAQCategory }> = ({
  category,
}) => {
  const [openEntryId, setOpenEntryId] = useState<string | number | null>(null);

  const toggleEntry = (entryId: string | number) => {
    setOpenEntryId(openEntryId === entryId ? null : entryId);
  };

  const handleKeyDown = (e: React.KeyboardEvent, entryId: string | number) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleEntry(entryId);
    }
  };

  if (category.entries.length === 0) {
    return null;
  }

  return (
    <div className="mb-8" id={`category-${category.slug}`}>
      {/* Category Header */}
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          {category.name}
        </h2>
        {category.description && (
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {category.description}
          </p>
        )}
      </div>

      {/* FAQ Entries */}
      <div className="space-y-3">
        {category.entries.map((entry) => {
          const isOpen = openEntryId === entry.id;

          return (
            <div
              key={entry.id}
              className="overflow-hidden rounded-lg border border-zinc-200 bg-white transition-all duration-200 dark:border-zinc-800 dark:bg-zinc-950"
            >
              {/* Question Button */}
              <button
                onClick={() => toggleEntry(entry.id)}
                onKeyDown={(e) => handleKeyDown(e, entry.id)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left transition-colors duration-200 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                aria-expanded={isOpen}
                aria-controls={`answer-${entry.id}`}
              >
                <h3 className="flex-1 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                  {entry.question}
                </h3>
                <ChevronDown
                  className={`h-5 w-5 flex-shrink-0 text-zinc-500 transition-transform duration-300 dark:text-zinc-400 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {/* Answer Content */}
              <div
                id={`answer-${entry.id}`}
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                  isOpen ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0"
                }`}
                role="region"
                aria-labelledby={`question-${entry.id}`}
              >
                <div className="px-5 pt-0 pb-5 leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {renderAnswer(entry.answer)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const FAQAccordion: React.FC<FAQAccordionProps> = ({ categories }) => {
  if (categories.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-zinc-600 dark:text-zinc-400">
          No FAQ entries available at this time.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {categories.map((category) => (
        <CategoryAccordion key={category.id} category={category} />
      ))}
    </div>
  );
};
