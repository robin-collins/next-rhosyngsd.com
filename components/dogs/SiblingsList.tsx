/**
 * SiblingsList Component
 * Display a dog's siblings grouped by relationship type
 *
 * Features:
 * - Groups siblings into full, paternal half, and maternal half
 * - Shows counts for each category
 * - Collapsible sections for better UX
 * - Uses DogCard components for consistent presentation
 * - Responsive grid layout
 */

"use client";

import React, { useState } from "react";
import { DogCard } from "./DogCard";
import { DogCardGrid } from "./DogCardGrid";
import type { Dog } from "@/lib/schemas/dog";

interface SiblingsListProps {
  fullSiblings: Dog[];
  paternalHalfSiblings: Dog[];
  maternalHalfSiblings: Dog[];
  counts: {
    full: number;
    paternal: number;
    maternal: number;
    total: number;
  };
  className?: string;
}

/**
 * Collapsible section header with count badge
 */
const SectionHeader: React.FC<{
  title: string;
  count: number;
  isOpen: boolean;
  onToggle: () => void;
  icon?: React.ReactNode;
}> = ({ title, count, isOpen, onToggle, icon }) => {
  return (
    <button
      onClick={onToggle}
      className="
        w-full flex items-center justify-between
        p-4 rounded-lg
        bg-warm-white border border-soft-gray
        hover:bg-gray-50 hover:border-rhosyn-red
        transition-all duration-300 ease-smooth
        group
      "
      aria-expanded={isOpen}
    >
      <div className="flex items-center gap-3">
        {icon && (
          <div className="text-rhosyn-red group-hover:scale-110 transition-transform">
            {icon}
          </div>
        )}
        <h3 className="font-display text-xl font-semibold text-text-primary">
          {title}
        </h3>
        <span className="
          inline-flex items-center justify-center
          min-w-[2rem] h-8 px-3 rounded-full
          bg-rhosyn-red text-white
          text-sm font-bold
        ">
          {count}
        </span>
      </div>

      {/* Expand/Collapse Icon */}
      <svg
        className={`
          w-6 h-6 text-text-secondary
          transition-transform duration-300
          ${isOpen ? "rotate-180" : "rotate-0"}
        `}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M19 9l-7 7-7-7"
        />
      </svg>
    </button>
  );
};

/**
 * Collapsible section content
 */
const SectionContent: React.FC<{
  isOpen: boolean;
  children: React.ReactNode;
}> = ({ isOpen, children }) => {
  return (
    <div
      className={`
        overflow-hidden transition-all duration-300 ease-smooth
        ${isOpen ? "max-h-[10000px] opacity-100 mt-6" : "max-h-0 opacity-0"}
      `}
    >
      {children}
    </div>
  );
};

/**
 * Empty state for section with no siblings
 */
const EmptyState: React.FC<{ message: string }> = ({ message }) => {
  return (
    <div className="
      p-8 text-center rounded-lg
      bg-warm-white border border-soft-gray
    ">
      <p className="text-text-muted">{message}</p>
    </div>
  );
};

export const SiblingsList: React.FC<SiblingsListProps> = ({
  fullSiblings,
  paternalHalfSiblings,
  maternalHalfSiblings,
  counts,
  className = "",
}) => {
  // State for collapsible sections (all open by default)
  const [openSections, setOpenSections] = useState({
    full: true,
    paternal: true,
    maternal: true,
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  // If no siblings at all, show empty state
  if (counts.total === 0) {
    return (
      <div className={className}>
        <EmptyState message="No siblings found for this dog." />
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Summary Header */}
      <div className="flex items-center gap-3 p-4 rounded-lg bg-gray-50 border border-soft-gray">
        <svg
          className="w-6 h-6 text-rhosyn-red"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
        </svg>
        <span className="font-display text-lg text-text-primary">
          <strong>{counts.total}</strong> {counts.total === 1 ? "sibling" : "siblings"} found
        </span>
      </div>

      {/* Full Siblings Section */}
      {counts.full > 0 && (
        <div>
          <SectionHeader
            title="Full Siblings"
            count={counts.full}
            isOpen={openSections.full}
            onToggle={() => toggleSection("full")}
            icon={
              <svg
                className="w-5 h-5"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" />
              </svg>
            }
          />
          <SectionContent isOpen={openSections.full}>
            <DogCardGrid>
              {fullSiblings.map((dog) => (
                <DogCard key={dog.id} dog={dog} />
              ))}
            </DogCardGrid>
          </SectionContent>
        </div>
      )}

      {/* Paternal Half-Siblings Section */}
      {counts.paternal > 0 && (
        <div>
          <SectionHeader
            title="Paternal Half-Siblings"
            count={counts.paternal}
            isOpen={openSections.paternal}
            onToggle={() => toggleSection("paternal")}
            icon={
              <svg
                className="w-5 h-5"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
              </svg>
            }
          />
          <SectionContent isOpen={openSections.paternal}>
            <p className="text-sm text-text-muted mb-4">
              Dogs sharing the same sire
            </p>
            <DogCardGrid>
              {paternalHalfSiblings.map((dog) => (
                <DogCard key={dog.id} dog={dog} />
              ))}
            </DogCardGrid>
          </SectionContent>
        </div>
      )}

      {/* Maternal Half-Siblings Section */}
      {counts.maternal > 0 && (
        <div>
          <SectionHeader
            title="Maternal Half-Siblings"
            count={counts.maternal}
            isOpen={openSections.maternal}
            onToggle={() => toggleSection("maternal")}
            icon={
              <svg
                className="w-5 h-5"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
              </svg>
            }
          />
          <SectionContent isOpen={openSections.maternal}>
            <p className="text-sm text-text-muted mb-4">
              Dogs sharing the same dam
            </p>
            <DogCardGrid>
              {maternalHalfSiblings.map((dog) => (
                <DogCard key={dog.id} dog={dog} />
              ))}
            </DogCardGrid>
          </SectionContent>
        </div>
      )}
    </div>
  );
};
