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

'use client';

import React, { useEffect, useState } from 'react';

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
  className = '',
}) => {
  const [activeId, setActiveId] = useState<string>('');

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
        rootMargin: '-80px 0px -80% 0px',
      }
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
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  if (items.length === 0) {
    return null;
  }

  return (
    <nav
      className={`
        bg-white rounded-lg border border-soft-gray p-6
        ${className}
      `}
      aria-label="Table of contents"
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <svg
          className="w-5 h-5 text-rhosyn-red"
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
        <h2 className="font-display text-lg font-semibold text-text-primary">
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
                className={`
                  text-left text-sm w-full py-1.5 px-2 rounded
                  transition-all duration-200
                  ${
                    isActive
                      ? 'text-rhosyn-red font-semibold bg-red-50'
                      : 'text-text-secondary hover:text-text-primary hover:bg-zinc-50'
                  }
                `}
              >
                {item.text}
              </button>
            </li>
          );
        })}
      </ul>

      {/* Back to top button */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="
          mt-6 w-full flex items-center justify-center gap-2
          px-4 py-2 rounded-md
          text-sm font-medium text-text-secondary
          border border-soft-gray
          hover:bg-zinc-50 hover:text-text-primary
          transition-all duration-200
        "
      >
        <svg
          className="w-4 h-4"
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

/**
 * Extract TOC items from Lexical rich text content
 */
export function extractTOCFromLexical(content: any): TOCItem[] {
  if (!content?.root?.children) {
    return [];
  }

  const items: TOCItem[] = [];

  content.root.children.forEach((node: any, index: number) => {
    if (node.type === 'heading' && node.tag) {
      const level = parseInt(node.tag.replace('h', ''), 10);
      const text = node.children
        ?.map((child: any) => child.text || '')
        .join('')
        .trim();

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
