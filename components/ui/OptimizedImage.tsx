"use client";

/**
 * Optimized Image Component
 *
 * Enhanced Next.js Image component with:
 * - Automatic blur placeholders
 * - Lazy loading support
 * - Error handling with fallback
 * - Loading states
 * - LQIP (Low Quality Image Placeholder) support
 */

import Image from "next/image";
import { useState } from "react";

interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  fill?: boolean;
  priority?: boolean;
  className?: string;
  sizes?: string;
  quality?: number;
  objectFit?: "contain" | "cover" | "fill" | "none" | "scale-down";
  blurDataURL?: string;
  fallbackSrc?: string;
  onLoad?: () => void;
  onError?: () => void;
}

/**
 * Generate a simple blur placeholder data URL
 * This creates a tiny 10x10px gray gradient image
 */
const generateBlurPlaceholder = (): string => {
  return "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIHZpZXdCb3g9IjAgMCAxMCAxMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIGZpbGw9IiNlNWU3ZWIiLz48L3N2Zz4=";
};

/**
 * Default fallback image (transparent gray placeholder)
 */
const DEFAULT_FALLBACK = "/images/placeholder-dog.jpg";

export default function OptimizedImage({
  src,
  alt,
  width,
  height,
  fill = false,
  priority = false,
  className = "",
  sizes,
  quality = 85,
  objectFit = "cover",
  blurDataURL,
  fallbackSrc = DEFAULT_FALLBACK,
  onLoad,
  onError,
}: OptimizedImageProps) {
  const [imgSrc, setImgSrc] = useState(src);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  // Handle image load
  const handleLoad = (): void => {
    setIsLoading(false);
    if (onLoad) onLoad();
  };

  // Handle image error with fallback
  const handleError = (): void => {
    console.warn(`Failed to load image: ${imgSrc}`);
    setHasError(true);
    setIsLoading(false);
    if (imgSrc !== fallbackSrc) {
      setImgSrc(fallbackSrc);
    }
    if (onError) onError();
  };

  // Determine blur placeholder
  const placeholder = blurDataURL ? ("blur" as const) : ("empty" as const);
  const blurURL = blurDataURL || generateBlurPlaceholder();

  // Base image props
  const baseProps = {
    src: imgSrc,
    alt,
    quality,
    priority,
    onLoad: handleLoad,
    onError: handleError,
    placeholder,
    blurDataURL: placeholder === "blur" ? blurURL : undefined,
    className: `transition-opacity duration-300 ${isLoading ? "opacity-0" : "opacity-100"} ${className}`,
    style: {
      objectFit,
    },
  };

  // Render with fill or fixed dimensions
  if (fill) {
    return (
      <div className="relative h-full w-full">
        {isLoading && (
          <div className="absolute inset-0 animate-pulse bg-gray-200" />
        )}
        <Image {...baseProps} alt={alt} fill sizes={sizes || "100vw"} />
        {hasError && imgSrc === fallbackSrc && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 text-sm text-gray-400">
            Image unavailable
          </div>
        )}
      </div>
    );
  }

  // Fixed dimensions
  if (!width || !height) {
    console.error(
      "OptimizedImage: width and height are required when fill is false",
    );
    return null;
  }

  return (
    <div className="relative" style={{ width, height }}>
      {isLoading && (
        <div
          className="absolute inset-0 animate-pulse rounded bg-gray-200"
          style={{ width, height }}
        />
      )}
      <Image
        {...baseProps}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
      />
      {hasError && imgSrc === fallbackSrc && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-gray-100 text-sm text-gray-400"
          style={{ width, height }}
        >
          Image unavailable
        </div>
      )}
    </div>
  );
}

/**
 * Shimmer effect for loading placeholders
 */
export function ImageSkeleton({
  width,
  height,
  className = "",
}: {
  width?: number;
  height?: number;
  className?: string;
}) {
  const style = width && height ? { width, height } : {};

  return (
    <div
      className={`animate-pulse rounded bg-gray-200 ${className}`}
      style={style}
    >
      <div className="animate-shimmer h-full w-full bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200" />
    </div>
  );
}
