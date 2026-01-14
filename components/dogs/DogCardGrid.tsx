/**
 * DogCardGrid Component
 * Responsive grid layout for dog cards
 *
 * Features:
 * - Responsive columns: 1 (mobile), 2 (tablet), 3-4 (desktop)
 * - Gap spacing from design system
 * - Works with both DogCard and DogCardSkeleton
 */

import React from 'react';

interface DogCardGridProps {
  children: React.ReactNode;
  columns?: 3 | 4;
  className?: string;
}

export const DogCardGrid: React.FC<DogCardGridProps> = ({
  children,
  columns = 3,
  className = ''
}) => {
  const columnClasses = columns === 4
    ? 'md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
    : 'md:grid-cols-2 lg:grid-cols-3';

  return (
    <div
      className={`
        grid grid-cols-1 ${columnClasses}
        gap-6 md:gap-8
        ${className}
      `}
    >
      {children}
    </div>
  );
};
