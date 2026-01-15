/**
 * Watermark Utility Functions
 *
 * Handles watermark configuration and utilities for image protection.
 * Supports both CSS overlay and future server-side processing.
 */

export interface WatermarkConfig {
  enabled: boolean;
  opacity: number;
  position: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  padding: number;
  imagePath: string;
}

/**
 * Default watermark configuration
 * Can be overridden by environment variables
 */
export const DEFAULT_WATERMARK_CONFIG: WatermarkConfig = {
  enabled: true,
  opacity: parseFloat(process.env.NEXT_PUBLIC_WATERMARK_OPACITY || "0.3"),
  position: "bottom-right",
  padding: 16,
  imagePath: "/images/watermark.svg",
};

/**
 * Get watermark configuration
 * Merges environment variables with defaults
 */
export function getWatermarkConfig(
  overrides?: Partial<WatermarkConfig>,
): WatermarkConfig {
  return {
    ...DEFAULT_WATERMARK_CONFIG,
    ...overrides,
  };
}

/**
 * Generate CSS classes for watermark positioning
 */
export function getWatermarkPositionClasses(
  position: WatermarkConfig["position"],
): string {
  const positions = {
    "top-left": "top-4 left-4",
    "top-right": "top-4 right-4",
    "bottom-left": "bottom-4 left-4",
    "bottom-right": "bottom-4 right-4",
  };
  return positions[position];
}

/**
 * Check if an image should be watermarked
 * Based on media metadata or context
 */
export function shouldWatermark(
  watermarked?: boolean,
  forceWatermark?: boolean,
): boolean {
  if (forceWatermark !== undefined) {
    return forceWatermark;
  }
  if (watermarked !== undefined) {
    return watermarked;
  }
  return DEFAULT_WATERMARK_CONFIG.enabled;
}
