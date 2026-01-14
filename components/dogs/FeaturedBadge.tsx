/**
 * FeaturedBadge Component
 * Badge component for displaying featured status on dog cards
 *
 * Variants:
 * - stud: Gold badge for stud dogs
 * - female: Rose badge for females available
 * - upcoming: Blue badge for upcoming dogs
 */

import React from 'react';

export type BadgeVariant = 'stud' | 'female' | 'upcoming';

interface FeaturedBadgeProps {
  variant: BadgeVariant;
  className?: string;
}

const BADGE_CONFIG: Record<BadgeVariant, {
  label: string;
  colorClasses: string;
}> = {
  stud: {
    label: 'Stud Dog',
    colorClasses: 'bg-gradient-to-r from-gold to-gold-dark text-gsd-black border-gold-dark',
  },
  female: {
    label: 'For Sale',
    colorClasses: 'bg-rose-tint text-rhosyn-red border-rhosyn-rose',
  },
  upcoming: {
    label: 'Upcoming',
    colorClasses: 'bg-blue-50 text-blue-700 border-blue-300',
  },
};

export const FeaturedBadge: React.FC<FeaturedBadgeProps> = ({
  variant,
  className = ''
}) => {
  const config = BADGE_CONFIG[variant];

  return (
    <span
      className={`
        inline-flex items-center justify-center
        px-2.5 py-1
        text-xs font-semibold tracking-wide uppercase
        rounded-full border
        transition-all duration-300
        ${config.colorClasses}
        ${className}
      `}
    >
      {config.label}
    </span>
  );
};
