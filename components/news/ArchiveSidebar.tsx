/**
 * ArchiveSidebar Component
 * Year and month navigation for news archives
 *
 * Features:
 * - Collapsible year sections
 * - Month listing with post counts
 * - Active state highlighting
 * - Responsive design
 */

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

export interface ArchiveMonth {
  year: number;
  month: number;
  count: number;
}

interface ArchiveSidebarProps {
  archives: ArchiveMonth[];
  className?: string;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const ArchiveSidebar: React.FC<ArchiveSidebarProps> = ({
  archives,
  className = '',
}) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentYear = searchParams.get('year');
  const currentMonth = searchParams.get('month');

  // Group archives by year
  const archivesByYear = archives.reduce(
    (acc, archive) => {
      if (!acc[archive.year]) {
        acc[archive.year] = [];
      }
      acc[archive.year].push(archive);
      return acc;
    },
    {} as Record<number, ArchiveMonth[]>
  );

  // Sort years in descending order
  const years = Object.keys(archivesByYear)
    .map(Number)
    .sort((a, b) => b - a);

  // Track expanded years (default: expand current year or latest year)
  const defaultExpandedYear = currentYear
    ? parseInt(currentYear)
    : years[0] || new Date().getFullYear();
  const [expandedYears, setExpandedYears] = useState<Set<number>>(
    new Set([defaultExpandedYear])
  );

  const toggleYear = (year: number) => {
    setExpandedYears((prev) => {
      const next = new Set(prev);
      if (next.has(year)) {
        next.delete(year);
      } else {
        next.add(year);
      }
      return next;
    });
  };

  const isActive = (year: number, month?: number) => {
    if (month === undefined) {
      return currentYear === year.toString() && !currentMonth;
    }
    return (
      currentYear === year.toString() && currentMonth === month.toString()
    );
  };

  return (
    <div
      className={`
        bg-warm-white rounded-lg border border-soft-gray p-6
        ${className}
      `}
    >
      <h2 className="font-display text-2xl font-semibold text-text-primary mb-6">
        Archives
      </h2>

      {/* All Posts Link */}
      <Link
        href="/news"
        className={`
          block px-4 py-2 rounded-md mb-4
          transition-colors duration-200
          ${
            !currentYear && !currentMonth
              ? 'bg-rhosyn-red text-white'
              : 'text-text-primary hover:bg-zinc-100'
          }
        `}
      >
        <span className="font-medium">All Posts</span>
      </Link>

      {/* Years List */}
      <div className="space-y-2">
        {years.map((year) => {
          const yearArchives = archivesByYear[year].sort((a, b) => b.month - a.month);
          const isExpanded = expandedYears.has(year);
          const totalCount = yearArchives.reduce(
            (sum, archive) => sum + archive.count,
            0
          );

          return (
            <div key={year}>
              {/* Year Header */}
              <button
                onClick={() => toggleYear(year)}
                className={`
                  w-full flex items-center justify-between
                  px-4 py-2 rounded-md
                  transition-colors duration-200
                  ${
                    isActive(year)
                      ? 'bg-rhosyn-red text-white'
                      : 'text-text-primary hover:bg-zinc-100'
                  }
                `}
              >
                <span className="font-semibold">{year}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm opacity-75">({totalCount})</span>
                  <svg
                    className={`
                      w-4 h-4 transition-transform duration-200
                      ${isExpanded ? 'rotate-90' : ''}
                    `}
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
              </button>

              {/* Months List */}
              {isExpanded && (
                <div className="ml-4 mt-2 space-y-1">
                  {yearArchives.map((archive) => (
                    <Link
                      key={`${archive.year}-${archive.month}`}
                      href={`/news?year=${archive.year}&month=${archive.month}`}
                      className={`
                        block px-4 py-2 rounded-md
                        transition-colors duration-200
                        ${
                          isActive(archive.year, archive.month)
                            ? 'bg-rhosyn-red/10 text-rhosyn-red border border-rhosyn-red'
                            : 'text-text-secondary hover:bg-zinc-100'
                        }
                      `}
                    >
                      <div className="flex items-center justify-between">
                        <span>{MONTH_NAMES[archive.month - 1]}</span>
                        <span className="text-sm opacity-75">
                          ({archive.count})
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {years.length === 0 && (
        <div className="text-center py-8 text-text-muted">
          <p>No archives available</p>
        </div>
      )}
    </div>
  );
};
