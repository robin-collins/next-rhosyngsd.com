/**
 * DogPhoto Component
 * Optimized image component for dog photos with Next.js Image
 *
 * Features:
 * - Aspect ratio container (4:3)
 * - Blur placeholder
 * - Fallback silhouette for missing photos
 * - Next.js Image optimization
 * - Optional watermarking (enabled by default)
 * - Auto-advancing slideshow when multiple photos provided
 */

import React from "react";
import { WatermarkedDogPhoto } from "@/components/ui/WatermarkedImage";
import { DogCardSlideshow } from "./DogCardSlideshow";

interface DogPhotoProps {
  src?: string | null;
  srcs?: string[];
  alt: string;
  className?: string;
  priority?: boolean;
  watermarked?: boolean;
}

export const DogPhoto: React.FC<DogPhotoProps> = ({
  src,
  srcs,
  alt,
  className = "",
  priority = false,
  watermarked = true,
}) => {
  if (srcs && srcs.length >= 2) {
    return (
      <DogCardSlideshow srcs={srcs} alt={alt} priority={priority} />
    );
  }

  return (
    <WatermarkedDogPhoto
      src={srcs?.[0] || src}
      alt={alt}
      className={className}
      priority={priority}
      watermarked={watermarked}
    />
  );
};
