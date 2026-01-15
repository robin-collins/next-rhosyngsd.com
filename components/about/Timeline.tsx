"use client";

import { useState } from "react";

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
  category?: "founding" | "achievement" | "milestone" | "expansion";
}

interface TimelineProps {
  events: TimelineEvent[];
}

const categoryColors = {
  founding: "from-rhosyn-red to-rhosyn-crimson",
  achievement: "from-gold to-gold-light",
  milestone: "from-gsd-tan to-gsd-copper",
  expansion: "from-green-health to-green-light",
};

const categoryIcons = {
  founding: (
    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
    </svg>
  ),
  achievement: (
    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
    </svg>
  ),
  milestone: (
    <svg
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  ),
  expansion: (
    <svg
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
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
        className="from-rhosyn-red via-gold to-gsd-tan absolute top-0 bottom-0 left-8 w-0.5 bg-gradient-to-b md:top-1/2 md:right-0 md:bottom-auto md:left-0 md:h-0.5 md:w-auto md:bg-gradient-to-r"
        aria-hidden="true"
      />

      {/* Timeline Events */}
      <div className="relative space-y-12 md:flex md:items-start md:justify-between md:space-y-0">
        {events.map((event, index) => {
          const category = event.category || "milestone";
          const isHovered = hoveredIndex === index;

          return (
            <div
              key={index}
              className="relative pl-20 md:flex-1 md:pl-0 md:text-center"
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {/* Event Marker */}
              <div
                className={`absolute left-0 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br md:top-0 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 ${categoryColors[category]} ease-elegant shadow-lg transition-all duration-300 ${isHovered ? "scale-110 shadow-xl" : "scale-100"}`}
              >
                <div className="text-white">{categoryIcons[category]}</div>
              </div>

              {/* Event Card */}
              <div
                className={`bg-warm-white border-soft-gray ease-elegant rounded-lg border p-6 transition-all duration-300 ${isHovered ? "-translate-y-1 transform shadow-lg" : "shadow-sm"}`}
              >
                {/* Year Badge */}
                <div
                  className={`mb-4 inline-block rounded-full bg-gradient-to-r px-4 py-1.5 text-sm font-semibold ${categoryColors[category]} text-white shadow-md`}
                >
                  {event.year}
                </div>

                {/* Title */}
                <h3 className="font-display text-text-primary mb-3 text-xl font-semibold">
                  {event.title}
                </h3>

                {/* Description */}
                <p className="text-text-secondary leading-relaxed">
                  {event.description}
                </p>

                {/* Category Label */}
                {event.category && (
                  <div className="border-soft-gray mt-4 border-t pt-4">
                    <span className="text-text-muted text-xs font-semibold tracking-wide uppercase">
                      {event.category}
                    </span>
                  </div>
                )}
              </div>

              {/* Connecting Line to Timeline (desktop only) */}
              <div
                className="to-soft-gray absolute top-0 left-1/2 hidden h-8 w-0.5 -translate-x-1/2 -translate-y-full bg-gradient-to-b from-transparent md:block"
                aria-hidden="true"
              />
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="border-soft-gray mt-16 border-t pt-8">
        <div className="flex flex-wrap justify-center gap-6">
          {Object.entries(categoryColors).map(([category, gradient]) => (
            <div key={category} className="flex items-center gap-2">
              <div
                className={`h-3 w-3 rounded-full bg-gradient-to-r ${gradient}`}
                aria-hidden="true"
              />
              <span className="text-text-secondary text-sm capitalize">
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
