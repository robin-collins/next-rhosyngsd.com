/**
 * DogCardSkeleton Component
 * Loading skeleton that matches DogCard layout
 *
 * Features:
 * - Animated pulse effect
 * - Matches card dimensions and layout
 * - Accessible loading state
 */

import React from "react";

interface DogCardSkeletonProps {
  className?: string;
}

export const DogCardSkeleton: React.FC<DogCardSkeletonProps> = ({
  className = "",
}) => {
  return (
    <div
      className={`bg-warm-white border-soft-gray block animate-pulse overflow-hidden rounded-lg border ${className} `}
      role="status"
      aria-label="Loading dog card"
    >
      {/* Photo Skeleton */}
      <div className="bg-soft-gray relative aspect-[4/3] w-full">
        {/* Badge placeholders */}
        <div className="absolute top-3 left-3 flex gap-2">
          <div className="bg-text-muted/20 h-6 w-20 rounded-full" />
        </div>
        <div className="absolute top-3 right-3">
          <div className="bg-text-muted/20 h-8 w-8 rounded-full" />
        </div>
      </div>

      {/* Content Skeleton */}
      <div className="p-5">
        {/* Name */}
        <div className="bg-text-muted/20 mb-2 h-7 w-3/4 rounded" />

        {/* Registration Number */}
        <div className="bg-text-muted/15 mb-3 h-4 w-1/2 rounded" />

        {/* Additional Info */}
        <div className="flex gap-2">
          <div className="bg-text-muted/15 h-4 w-16 rounded" />
          <div className="bg-text-muted/15 h-4 w-20 rounded" />
        </div>
      </div>
    </div>
  );
};
