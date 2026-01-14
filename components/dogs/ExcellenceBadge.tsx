/**
 * ExcellenceBadge Component
 * Badge component for displaying excellent grade status on dog cards
 *
 * Displays a prestigious gold badge for dogs with Excellent (Ex) grade.
 * Includes grade information with champion-level styling.
 */

import React from 'react';

export interface ExcellenceBadgeProps {
  grade?: string | null;
  className?: string;
  variant?: 'overlay' | 'inline';
}

/**
 * Grade display configuration
 * Maps breed survey grades to badge styles
 */
const GRADE_CONFIG: Record<string, {
  label: string;
  colorClasses: string;
  showBadge: boolean;
}> = {
  'Ex': {
    label: 'Excellent',
    colorClasses: 'bg-gradient-to-r from-gold to-gold-light text-gsd-black border-gold-dark shadow-gold',
    showBadge: true,
  },
  'V': {
    label: 'Vorzüglich',
    colorClasses: 'bg-gradient-to-r from-gold to-gold-light text-gsd-black border-gold-dark shadow-gold',
    showBadge: true,
  },
  'VG': {
    label: 'Very Good',
    colorClasses: 'bg-gradient-to-r from-gold-light to-gold text-gsd-black border-gold',
    showBadge: true,
  },
  'G': {
    label: 'Good',
    colorClasses: 'bg-gradient-to-r from-gsd-tan to-gsd-copper text-warm-white border-gsd-mahogany',
    showBadge: false,
  },
  'SG': {
    label: 'Satisfactory',
    colorClasses: 'bg-gradient-to-r from-gsd-tan to-gsd-copper text-warm-white border-gsd-mahogany',
    showBadge: false,
  },
};

export const ExcellenceBadge: React.FC<ExcellenceBadgeProps> = ({
  grade,
  className = '',
  variant = 'overlay'
}) => {
  if (!grade) return null;

  const config = GRADE_CONFIG[grade];
  if (!config || !config.showBadge) return null;

  const baseClasses = `
    inline-flex items-center gap-1.5
    px-3 py-1.5
    text-xs font-bold tracking-wide uppercase
    rounded-full border-2
    transition-all duration-300
    ${config.colorClasses}
  `;

  const variantClasses = variant === 'overlay'
    ? 'shadow-lg backdrop-blur-sm'
    : 'shadow-md';

  return (
    <span
      className={`${baseClasses} ${variantClasses} ${className}`}
      title={`Grade: ${config.label}`}
    >
      {/* Trophy Icon for Excellence */}
      <svg
        className="w-4 h-4"
        fill="currentColor"
        viewBox="0 0 24 24"
      >
        <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
      </svg>
      <span>{config.label}</span>
    </span>
  );
};
