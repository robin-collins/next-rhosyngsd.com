/**
 * DogCardSkeleton Component
 * Loading skeleton that matches DogCard layout
 *
 * Features:
 * - Animated pulse effect
 * - Matches card dimensions and layout
 * - Accessible loading state
 */

import React from 'react';

interface DogCardSkeletonProps {
  className?: string;
}

export const DogCardSkeleton: React.FC<DogCardSkeletonProps> = ({
  className = ''
}) => {
  return (
    <div
      className={`
        block
        bg-warm-white rounded-lg overflow-hidden
        border border-soft-gray
        animate-pulse
        ${className}
      `}
      role="status"
      aria-label="Loading dog card"
    >
      {/* Photo Skeleton */}
      <div className="relative w-full aspect-[4/3] bg-soft-gray">
        {/* Badge placeholders */}
        <div className="absolute top-3 left-3 flex gap-2">
          <div className="w-20 h-6 bg-text-muted/20 rounded-full" />
        </div>
        <div className="absolute top-3 right-3">
          <div className="w-8 h-8 bg-text-muted/20 rounded-full" />
        </div>
      </div>

      {/* Content Skeleton */}
      <div className="p-5">
        {/* Name */}
        <div className="h-7 bg-text-muted/20 rounded mb-2 w-3/4" />

        {/* Registration Number */}
        <div className="h-4 bg-text-muted/15 rounded mb-3 w-1/2" />

        {/* Additional Info */}
        <div className="flex gap-2">
          <div className="h-4 bg-text-muted/15 rounded w-16" />
          <div className="h-4 bg-text-muted/15 rounded w-20" />
        </div>
      </div>
    </div>
  );
};
