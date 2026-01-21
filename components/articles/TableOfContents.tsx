/**
 * TableOfContents Component
 * Auto-generated table of contents for long articles
 *
 * Features:
 * - Extracts headings from article content
 * - Smooth scroll to sections
 * - Active section highlighting
 * - Sticky positioning on desktop
 */

"use client";

import { useEffect, useState } from "react";

export interface TOCItem {
  id: string;
  text: string;
  level: number;
}

interface TableOfContentsProps {
  items: TOCItem[];
  className?: string;
}

export const TableOfContents: React.FC<TableOfContentsProps> = ({
  items,
  className = "",
}) => {
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    // Track active section based on scroll position
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-80px 0px -80% 0px",
      },
    );

    // Observe all heading elements
    items.forEach((item) => {
      const element = document.getElementById(item.id);
      if (element) {
        observer.observe(element);
      }
    });

    return () => {
      observer.disconnect();
    };
  }, [items]);

  const handleClick = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -80; // Offset for fixed header
      const y =
        element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  if (items.length === 0) {
    return null;
  }

  return (
    <nav
      className={`border-soft-gray rounded-lg border bg-white p-6 ${className} `}
      aria-label="Table of contents"
    >
      {/* Header */}
      <div className="mb-4 flex items-center gap-2">
        <svg
          className="text-rhosyn-red h-5 w-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>
        <h2 className="font-display text-text-primary text-lg font-semibold">
          Table of Contents
        </h2>
      </div>

      {/* TOC Items */}
      <ul className="space-y-2">
        {items.map((item) => {
          const isActive = activeId === item.id;
          const indent = (item.level - 1) * 12; // 12px per level

          return (
            <li key={item.id} style={{ paddingLeft: `${indent}px` }}>
              <button
                onClick={() => handleClick(item.id)}
                className={`w-full rounded px-2 py-1.5 text-left text-sm transition-all duration-200 ${
                  isActive
                    ? "text-rhosyn-red bg-red-50 font-semibold"
                    : "text-text-secondary hover:text-text-primary hover:bg-zinc-50"
                } `}
              >
                {item.text}
              </button>
            </li>
          );
        })}
      </ul>

      {/* Back to top button */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="text-text-secondary border-soft-gray hover:text-text-primary mt-6 flex w-full items-center justify-center gap-2 rounded-md border px-4 py-2 text-sm font-medium transition-all duration-200 hover:bg-zinc-50"
      >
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
            d="M5 10l7-7m0 0l7 7m-7-7v18"
          />
        </svg>
        Back to Top
      </button>
    </nav>
  );
};

interface LexicalNode {
  type: string;
  text?: string;
  tag?: string;
  children?: LexicalNode[];
}

interface LexicalContent {
  root?: {
    children?: LexicalNode[];
  };
}

/**
 * Extract TOC items from Lexical rich text content
 */
export function extractTOCFromLexical(content: LexicalContent): TOCItem[] {
  if (!content?.root?.children) {
    return [];
  }

  const items: TOCItem[] = [];

  content.root.children.forEach((node: LexicalNode, index: number) => {
    if (node.type === "heading" && node.tag) {
      const level = parseInt(node.tag.replace("h", ""), 10);
      const text =
        node.children
          ?.map((child: LexicalNode) => child.text ?? "")
          .join("")
          .trim() ?? "";

      if (text && level >= 2 && level <= 4) {
        // Only include h2, h3, h4
        items.push({
          id: `heading-${index}`,
          text,
          level: level - 1, // Normalize to 1-based indexing for indentation
        });
      }
    }
  });

  return items;
}
