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

"use client";

import React from "react";
import { List, Heart, Award, Stethoscope, Lightbulb } from "lucide-react";

export type ArticleCategory =
  | "all"
  | "health"
  | "standards"
  | "dentition"
  | "general";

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
    id: "all",
    label: "All Articles",
    icon: <List className="h-4 w-4" />,
  },
  {
    id: "health",
    label: "Health Conditions",
    icon: <Heart className="h-4 w-4" />,
  },
  {
    id: "standards",
    label: "Breed Standards",
    icon: <Award className="h-4 w-4" />,
  },
  {
    id: "dentition",
    label: "Dentition",
    icon: <Stethoscope className="h-4 w-4" />,
  },
  {
    id: "general",
    label: "General Information",
    icon: <Lightbulb className="h-4 w-4" />,
  },
];

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  activeCategory,
  onCategoryChange,
  counts,
  className = "",
}) => {
  return (
    <div
      className={`border-soft-gray rounded-lg border bg-white p-2 ${className}`}
    >
      {/* Desktop: Horizontal tabs */}
      <div className="hidden gap-2 md:flex">
        {categories.map((category) => {
          const isActive = activeCategory === category.id;
          const count = counts?.[category.id] ?? 0;

          return (
            <button
              key={category.id}
              onClick={() => onCategoryChange(category.id)}
              className={`flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-rhosyn-red text-white shadow-md"
                  : "text-text-secondary hover:text-text-primary hover:bg-zinc-100"
              } `}
            >
              {category.icon}
              <span>{category.label}</span>
              {count > 0 && (
                <span
                  className={`ml-1 rounded-full px-2 py-0.5 text-xs ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-zinc-200 text-zinc-700"
                  } `}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Mobile: Vertical list */}
      <div className="flex flex-col gap-1 md:hidden">
        {categories.map((category) => {
          const isActive = activeCategory === category.id;
          const count = counts?.[category.id] ?? 0;

          return (
            <button
              key={category.id}
              onClick={() => onCategoryChange(category.id)}
              className={`flex items-center justify-between rounded-md px-4 py-3 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-rhosyn-red text-white shadow-md"
                  : "text-text-secondary hover:text-text-primary hover:bg-zinc-100"
              } `}
            >
              <div className="flex items-center gap-2">
                {category.icon}
                <span>{category.label}</span>
              </div>
              {count > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-zinc-200 text-zinc-700"
                  } `}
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
