/**
 * CategoryFilter Component
 * Category tabs for filtering articles
 *
 * Features:
 * - Tab-based interface
 * - Active state highlighting
 * - Article counts per category
 * - Responsive layout
 */

'use client';

import React from 'react';

export type ArticleCategory = 'all' | 'health' | 'standards' | 'dentition' | 'general';

interface CategoryFilterProps {
  activeCategory: ArticleCategory;
  onCategoryChange: (category: ArticleCategory) => void;
  counts?: {
    all: number;
    health: number;
    standards: number;
    dentition: number;
    general: number;
  };
  className?: string;
}

const categories: Array<{
  id: ArticleCategory;
  label: string;
  icon: React.ReactNode;
}> = [
  {
    id: 'all',
    label: 'All Articles',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4 6h16M4 10h16M4 14h16M4 18h16"
        />
      </svg>
    ),
  },
  {
    id: 'health',
    label: 'Health Conditions',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
    ),
  },
  {
    id: 'standards',
    label: 'Breed Standards',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  },
  {
    id: 'dentition',
    label: 'Dentition',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  },
  {
    id: 'general',
    label: 'General Information',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  },
];

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  activeCategory,
  onCategoryChange,
  counts,
  className = '',
}) => {
  return (
    <div className={`bg-white rounded-lg border border-soft-gray p-2 ${className}`}>
      {/* Desktop: Horizontal tabs */}
      <div className="hidden md:flex gap-2">
        {categories.map((category) => {
          const isActive = activeCategory === category.id;
          const count = counts?.[category.id] ?? 0;

          return (
            <button
              key={category.id}
              onClick={() => onCategoryChange(category.id)}
              className={`
                flex items-center gap-2 px-4 py-2.5 rounded-md
                text-sm font-medium
                transition-all duration-200
                ${
                  isActive
                    ? 'bg-rhosyn-red text-white shadow-md'
                    : 'text-text-secondary hover:bg-zinc-100 hover:text-text-primary'
                }
              `}
            >
              {category.icon}
              <span>{category.label}</span>
              {count > 0 && (
                <span
                  className={`
                    ml-1 px-2 py-0.5 rounded-full text-xs
                    ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-zinc-200 text-zinc-700'
                    }
                  `}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Mobile: Vertical list */}
      <div className="flex md:hidden flex-col gap-1">
        {categories.map((category) => {
          const isActive = activeCategory === category.id;
          const count = counts?.[category.id] ?? 0;

          return (
            <button
              key={category.id}
              onClick={() => onCategoryChange(category.id)}
              className={`
                flex items-center justify-between px-4 py-3 rounded-md
                text-sm font-medium
                transition-all duration-200
                ${
                  isActive
                    ? 'bg-rhosyn-red text-white shadow-md'
                    : 'text-text-secondary hover:bg-zinc-100 hover:text-text-primary'
                }
              `}
            >
              <div className="flex items-center gap-2">
                {category.icon}
                <span>{category.label}</span>
              </div>
              {count > 0 && (
                <span
                  className={`
                    px-2 py-0.5 rounded-full text-xs
                    ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-zinc-200 text-zinc-700'
                    }
                  `}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
