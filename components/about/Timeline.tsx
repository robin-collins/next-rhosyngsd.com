'use client';

import { useState } from 'react';

/**
 * Timeline Component
 *
 * Visual timeline for displaying milestones in the kennel's history.
 * Features an interactive design with hover effects and responsive layout.
 */

export interface TimelineEvent {
  year: string;
  title: string;
  description: string;
  category?: 'founding' | 'achievement' | 'milestone' | 'expansion';
}

interface TimelineProps {
  events: TimelineEvent[];
}

const categoryColors = {
  founding: 'from-rhosyn-red to-rhosyn-crimson',
  achievement: 'from-gold to-gold-light',
  milestone: 'from-gsd-tan to-gsd-copper',
  expansion: 'from-green-health to-green-light',
};

const categoryIcons = {
  founding: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
    </svg>
  ),
  achievement: (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
    </svg>
  ),
  milestone: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  ),
  expansion: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M13 10V3L4 14h7v7l9-11h-7z"
      />
    </svg>
  ),
};

export function Timeline({ events }: TimelineProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (events.length === 0) {
    return null;
  }

  return (
    <div className="relative py-12">
      {/* Timeline Line - Vertical on mobile, horizontal on desktop */}
      <div
        className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-rhosyn-red via-gold to-gsd-tan
                      md:left-0 md:right-0 md:top-1/2 md:bottom-auto md:w-auto md:h-0.5 md:bg-gradient-to-r"
        aria-hidden="true"
      />

      {/* Timeline Events */}
      <div className="relative space-y-12 md:space-y-0 md:flex md:justify-between md:items-start">
        {events.map((event, index) => {
          const category = event.category || 'milestone';
          const isHovered = hoveredIndex === index;

          return (
            <div
              key={index}
              className="relative pl-20 md:pl-0 md:flex-1 md:text-center"
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {/* Event Marker */}
              <div
                className={`absolute left-0 md:left-1/2 md:top-0 md:-translate-x-1/2 md:-translate-y-1/2
                           w-16 h-16 rounded-full flex items-center justify-center
                           bg-gradient-to-br ${categoryColors[category]}
                           shadow-lg transition-all duration-300 ease-elegant
                           ${isHovered ? 'scale-110 shadow-xl' : 'scale-100'}`}
              >
                <div className="text-white">
                  {categoryIcons[category]}
                </div>
              </div>

              {/* Event Card */}
              <div
                className={`bg-warm-white rounded-lg p-6 border border-soft-gray
                           transition-all duration-300 ease-elegant
                           ${isHovered ? 'shadow-lg transform -translate-y-1' : 'shadow-sm'}`}
              >
                {/* Year Badge */}
                <div
                  className={`inline-block px-4 py-1.5 mb-4 rounded-full text-sm font-semibold
                             bg-gradient-to-r ${categoryColors[category]} text-white
                             shadow-md`}
                >
                  {event.year}
                </div>

                {/* Title */}
                <h3 className="font-display text-xl font-semibold text-text-primary mb-3">
                  {event.title}
                </h3>

                {/* Description */}
                <p className="text-text-secondary leading-relaxed">
                  {event.description}
                </p>

                {/* Category Label */}
                {event.category && (
                  <div className="mt-4 pt-4 border-t border-soft-gray">
                    <span className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                      {event.category}
                    </span>
                  </div>
                )}
              </div>

              {/* Connecting Line to Timeline (desktop only) */}
              <div
                className="hidden md:block absolute left-1/2 top-0 w-0.5 h-8 -translate-x-1/2 -translate-y-full
                           bg-gradient-to-b from-transparent to-soft-gray"
                aria-hidden="true"
              />
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-16 pt-8 border-t border-soft-gray">
        <div className="flex flex-wrap justify-center gap-6">
          {Object.entries(categoryColors).map(([category, gradient]) => (
            <div key={category} className="flex items-center gap-2">
              <div
                className={`w-3 h-3 rounded-full bg-gradient-to-r ${gradient}`}
                aria-hidden="true"
              />
              <span className="text-sm text-text-secondary capitalize">
                {category}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Timeline;
