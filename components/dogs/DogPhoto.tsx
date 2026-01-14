/**
 * DogPhoto Component
 * Optimized image component for dog photos with Next.js Image
 *
 * Features:
 * - Aspect ratio container (4:3)
 * - Blur placeholder
 * - Fallback silhouette for missing photos
 * - Next.js Image optimization
 */

import React from 'react';
import Image from 'next/image';

interface DogPhotoProps {
  src?: string | null;
  alt: string;
  className?: string;
  priority?: boolean;
}

export const DogPhoto: React.FC<DogPhotoProps> = ({
  src,
  alt,
  className = '',
  priority = false,
}) => {
  // Fallback placeholder if no image provided
  const imageSrc = src || '/images/dog-silhouette.svg';
  const hasImage = Boolean(src);

  return (
    <div
      className={`
        relative w-full aspect-[4/3] overflow-hidden
        bg-soft-gray
        ${className}
      `}
    >
      {hasImage ? (
        <Image
          src={imageSrc}
          alt={alt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          placeholder="blur"
          blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI0Y1RjBFQiIvPjwvc3ZnPg=="
          priority={priority}
        />
      ) : (
        <div className="flex items-center justify-center w-full h-full">
          <div className="text-text-muted opacity-30">
            {/* Simple dog silhouette SVG */}
            <svg
              width="80"
              height="80"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="opacity-50"
            >
              <path d="M18 4c-.84 0-1.53.65-1.63 1.47L16 7l-1-1-1.97 2.47c-.12.15-.24.28-.38.39-.14.11-.3.19-.47.23L12 9l-.18-.01c-.17-.04-.33-.12-.47-.23-.14-.11-.26-.24-.38-.39L9 6 8 7l-.37-1.53C7.53 4.65 6.84 4 6 4c-1.1 0-2 .9-2 2 0 .37.11.7.28 1l1.44 2.89c.27.54.82.92 1.45.99L8 11v8c0 1.1.9 2 2 2s2-.9 2-2v-4h1v4c0 1.1.9 2 2 2s2-.9 2-2v-8l.83-.12c.63-.07 1.18-.45 1.45-.99L20.72 7c.17-.3.28-.63.28-1 0-1.1-.9-2-2-2z"/>
            </svg>
          </div>
        </div>
      )}
    </div>
  );
};
