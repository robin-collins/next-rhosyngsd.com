/**
 * ExcellenceBadge Component
 * Badge component for displaying excellent grade status on dog cards
 *
 * Displays a prestigious gold badge for dogs with Excellent (Ex) grade.
 * Includes grade information with champion-level styling.
 */

import React from "react";
import { Star } from "lucide-react";

export interface ExcellenceBadgeProps {
  grade?: string | null;
  className?: string;
  variant?: "overlay" | "inline";
}

/**
 * Grade display configuration
 * Maps breed survey grades to badge styles
 */
const GRADE_CONFIG: Record<
  string,
  {
    label: string;
    colorClasses: string;
    showBadge: boolean;
  }
> = {
  Ex: {
    label: "Excellent",
    colorClasses:
      "bg-gradient-to-r from-gold to-gold-light text-gsd-black border-gold-dark shadow-gold",
    showBadge: true,
  },
  V: {
    label: "Vorzüglich",
    colorClasses:
      "bg-gradient-to-r from-gold to-gold-light text-gsd-black border-gold-dark shadow-gold",
    showBadge: true,
  },
  VG: {
    label: "Very Good",
    colorClasses:
      "bg-gradient-to-r from-gold-light to-gold text-gsd-black border-gold",
    showBadge: true,
  },
  G: {
    label: "Good",
    colorClasses:
      "bg-gradient-to-r from-gsd-tan to-gsd-copper text-warm-white border-gsd-mahogany",
    showBadge: false,
  },
  SG: {
    label: "Satisfactory",
    colorClasses:
      "bg-gradient-to-r from-gsd-tan to-gsd-copper text-warm-white border-gsd-mahogany",
    showBadge: false,
  },
};

export const ExcellenceBadge: React.FC<ExcellenceBadgeProps> = ({
  grade,
  className = "",
  variant = "overlay",
}) => {
  if (!grade) return null;

  const config = GRADE_CONFIG[grade];
  if (!config || !config.showBadge) return null;

  const baseClasses = `
    inline-flex items-center gap-1.5
    px-3 py-1.5
    text-xs font-bold tracking-wide uppercase
    rounded-full border-2
    transition-all duration-300
    ${config.colorClasses}
  `;

  const variantClasses =
    variant === "overlay" ? "shadow-lg backdrop-blur-sm" : "shadow-md";

  return (
    <span
      className={`${baseClasses} ${variantClasses} ${className}`}
      title={`Grade: ${config.label}`}
    >
      {/* Trophy Icon for Excellence */}
      <Star className="h-4 w-4 fill-current" />
      <span>{config.label}</span>
    </span>
  );
};
