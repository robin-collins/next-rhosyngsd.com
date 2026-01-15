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
 */

import React from "react";
import { WatermarkedDogPhoto } from "@/components/ui/WatermarkedImage";

interface DogPhotoProps {
  src?: string | null;
  alt: string;
  className?: string;
  priority?: boolean;
  watermarked?: boolean;
}

export const DogPhoto: React.FC<DogPhotoProps> = ({
  src,
  alt,
  className = "",
  priority = false,
  watermarked = true,
}) => {
  return (
    <WatermarkedDogPhoto
      src={src}
      alt={alt}
      className={className}
      priority={priority}
      watermarked={watermarked}
    />
  );
};
