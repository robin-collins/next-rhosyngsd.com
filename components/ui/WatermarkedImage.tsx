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
  const WatermarkOverlay: React.ReactNode = showWatermark ? (
    <div
      className={`pointer-events-none absolute z-10 select-none ${getWatermarkPositionClasses(config.position)} `}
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
      <div className="relative h-full w-full">
        <Image {...imageProps} alt={alt} fill sizes={sizes || "100vw"} />
        {WatermarkOverlay}
      </div>
    );
  }

  // Fixed dimensions
  if (!width || !height) {
    console.error(
      "WatermarkedImage: width and height are required when fill is false",
    );
    return null;
  }

  return (
    <div className="relative" style={{ width, height }}>
      <Image
        {...imageProps}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
      />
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
  const hasImage = Boolean(src);

  if (!hasImage) {
    // No watermark for placeholder/fallback images
    return (
      <div
        className={`bg-soft-gray relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden ${className} `}
      >
        <Image
          src="/icons/animal-image-placeholder.svg"
          alt=""
          fill
          sizes="(max-width: 768px) 60vw, 400px"
          className="object-contain object-center p-8 opacity-30"
        />
      </div>
    );
  }

  return (
    <div
      className={`bg-soft-gray relative aspect-[4/3] w-full overflow-hidden ${className} `}
    >
      <WatermarkedImage
        src={src!}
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
