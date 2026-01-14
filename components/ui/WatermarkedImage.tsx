"use client";

/**
 * WatermarkedImage Component
 *
 * Image component with automatic watermark overlay.
 * Applies a subtle, semi-transparent watermark to protect images
 * while preserving the original file.
 *
 * Features:
 * - CSS overlay watermark (no server processing needed)
 * - Configurable opacity and position
 * - Respects watermarked flag from PayloadCMS media
 * - Built on Next.js Image optimization
 */

import Image from "next/image";
import React from "react";
import {
  getWatermarkConfig,
  getWatermarkPositionClasses,
  shouldWatermark,
  type WatermarkConfig,
} from "@/lib/watermark";

interface WatermarkedImageProps {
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
  watermarked?: boolean;
  forceWatermark?: boolean;
  watermarkConfig?: Partial<WatermarkConfig>;
}

/**
 * Image component with watermark overlay
 */
export default function WatermarkedImage({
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
  watermarked = true,
  forceWatermark,
  watermarkConfig,
}: WatermarkedImageProps) {
  // Determine if watermark should be applied
  const showWatermark = shouldWatermark(watermarked, forceWatermark);
  const config = getWatermarkConfig(watermarkConfig);

  // Base image props
  const imageProps = {
    src,
    alt,
    quality,
    priority,
    className: `transition-opacity duration-300 ${className}`,
    style: {
      objectFit,
    },
    ...(blurDataURL && {
      placeholder: "blur" as const,
      blurDataURL,
    }),
  };

  // Watermark overlay component
  const WatermarkOverlay = showWatermark ? (
    <div
      className={`
        absolute z-10 pointer-events-none select-none
        ${getWatermarkPositionClasses(config.position)}
      `}
      style={{
        opacity: config.opacity,
        padding: `${config.padding}px`,
      }}
      aria-hidden="true"
    >
      <Image
        src={config.imagePath}
        alt=""
        width={150}
        height={38}
        className="drop-shadow-sm"
        priority={priority}
      />
    </div>
  ) : null;

  // Render with fill or fixed dimensions
  if (fill) {
    return (
      <div className="relative w-full h-full">
        <Image {...imageProps} fill sizes={sizes || "100vw"} />
        {WatermarkOverlay}
      </div>
    );
  }

  // Fixed dimensions
  if (!width || !height) {
    console.error(
      "WatermarkedImage: width and height are required when fill is false"
    );
    return null;
  }

  return (
    <div className="relative" style={{ width, height }}>
      <Image {...imageProps} width={width} height={height} sizes={sizes} />
      {WatermarkOverlay}
    </div>
  );
}

/**
 * Convenience component for dog photos with watermark
 */
export function WatermarkedDogPhoto({
  src,
  alt,
  className = "",
  priority = false,
  watermarked = true,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  priority?: boolean;
  watermarked?: boolean;
}) {
  // Fallback placeholder if no image provided
  const imageSrc = src || "/images/dog-silhouette.svg";
  const hasImage = Boolean(src);

  if (!hasImage) {
    // No watermark for placeholder/fallback images
    return (
      <div
        className={`
          relative w-full aspect-[4/3] overflow-hidden
          bg-soft-gray flex items-center justify-center
          ${className}
        `}
      >
        <div className="text-text-muted opacity-30">
          <svg
            width="80"
            height="80"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="opacity-50"
          >
            <path d="M18 4c-.84 0-1.53.65-1.63 1.47L16 7l-1-1-1.97 2.47c-.12.15-.24.28-.38.39-.14.11-.3.19-.47.23L12 9l-.18-.01c-.17-.04-.33-.12-.47-.23-.14-.11-.26-.24-.38-.39L9 6 8 7l-.37-1.53C7.53 4.65 6.84 4 6 4c-1.1 0-2 .9-2 2 0 .37.11.7.28 1l1.44 2.89c.27.54.82.92 1.45.99L8 11v8c0 1.1.9 2 2 2s2-.9 2-2v-4h1v4c0 1.1.9 2 2 2s2-.9 2-2v-8l.83-.12c.63-.07 1.18-.45 1.45-.99L20.72 7c.17-.3.28-.63.28-1 0-1.1-.9-2-2-2z" />
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`
        relative w-full aspect-[4/3] overflow-hidden
        bg-soft-gray
        ${className}
      `}
    >
      <WatermarkedImage
        src={imageSrc}
        alt={alt}
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
        priority={priority}
        watermarked={watermarked}
        blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI0Y1RjBFQiIvPjwvc3ZnPg=="
      />
    </div>
  );
}
