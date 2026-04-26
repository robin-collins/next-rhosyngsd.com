/**
 * Linebreeding Analysis Utilities
 *
 * Provides functions for calculating and analyzing linebreeding in dog pedigrees.
 * Uses the pedigree CTE from reference/pedigree-with-lb.sql to identify common
 * ancestors and calculate the Coefficient of Inbreeding (COI).
 */

import { z } from "zod";

/**
 * Common Ancestor Schema
 * Represents a dog appearing on BOTH sire and dam sides of a pedigree —
 * the canonical definition of linebreeding. An ancestor on only one side
 * doesn't reinforce traits and is not included.
 */
export const CommonAncestorSchema = z.object({
  name: z.string(),
  name_normalized: z.string(),
  occurrence_count: z.number().int().positive(),
  generations: z.string(), // e.g., "2-3-4" — every unique gen where ancestor appears (legacy)
  sire_gens: z.string(), // e.g., "3" or "3,5" — generations on the sire side of the pedigree
  dam_gens: z.string(), // e.g., "3" or "5" — generations on the dam side of the pedigree
  first_gen: z.number().int().min(1).max(5),
  paths: z.array(z.string()), // e.g., ["SS", "DS", "DSD"]
  coi_contribution: z.number(), // Contribution to overall COI
});

/**
 * Linebreeding Analysis Schema
 */
export const LinebreedingAnalysisSchema = z.object({
  coi_percentage: z.number(), // Coefficient of Inbreeding as percentage (0-100)
  coi_classification: z.string(), // Human-readable classification
  common_ancestors: z.array(CommonAncestorSchema),
  summary: z.string(), // Human-readable summary
});

export type CommonAncestor = z.infer<typeof CommonAncestorSchema>;
export type LinebreedingAnalysis = z.infer<typeof LinebreedingAnalysisSchema>;

/**
 * COI Classification Thresholds
 */
export const COI_THRESHOLDS = {
  LOW: 6.25, // <6.25% is considered low
  MODERATE: 12.5, // 6.25-12.5% is moderate
  HIGH: 25.0, // 12.5-25% is high, >25% is very high
} as const;

/**
 * Classify COI value into human-readable category
 */
export function classifyCOI(coiPercentage: number): string {
  if (coiPercentage === 0) {
    return "No inbreeding detected";
  }
  if (coiPercentage < COI_THRESHOLDS.LOW) {
    return "Low inbreeding (<6.25%)";
  }
  if (coiPercentage < COI_THRESHOLDS.MODERATE) {
    return "Moderate inbreeding (6.25-12.5%)";
  }
  if (coiPercentage < COI_THRESHOLDS.HIGH) {
    return "High inbreeding (12.5-25%)";
  }
  return "Very high inbreeding (>25%)";
}

/**
 * Get COI risk level for color coding
 * @returns 'low' | 'moderate' | 'high' | 'very-high'
 */
export function getCOIRiskLevel(
  coiPercentage: number,
): "low" | "moderate" | "high" | "very-high" {
  if (coiPercentage < COI_THRESHOLDS.LOW) {
    return "low";
  }
  if (coiPercentage < COI_THRESHOLDS.MODERATE) {
    return "moderate";
  }
  if (coiPercentage < COI_THRESHOLDS.HIGH) {
    return "high";
  }
  return "very-high";
}

/**
 * Format path notation to human-readable description
 * S = Sire, D = Dam
 * @example "SS" => "Sire's Sire"
 * @example "DSD" => "Dam's Sire's Dam"
 */
export function formatPath(path: string): string {
  if (!path || path.length === 0) {
    return "Target Dog";
  }

  const parts: string[] = [];
  const chars = path.split("");

  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];
    const isLast = i === chars.length - 1;

    if (char === "S") {
      parts.push(isLast ? "Sire" : "Sire's");
    } else if (char === "D") {
      parts.push(isLast ? "Dam" : "Dam's");
    }
  }

  return parts.join(" ");
}

/**
 * Get generation label from generation number
 */
export function getGenerationLabel(gen: number): string {
  switch (gen) {
    case 0:
      return "Target Dog";
    case 1:
      return "Parents";
    case 2:
      return "Grandparents";
    case 3:
      return "Great-Grandparents";
    case 4:
      return "Great-Great-Grandparents";
    case 5:
      return "Great-Great-Great-Grandparents";
    default:
      return `Generation ${gen}`;
  }
}

/**
 * Calculate the contribution to COI for a single ancestor occurrence
 * Formula: (1/2)^(generation + 1)
 */
export function calculateCOIContribution(generation: number): number {
  return Math.pow(0.5, generation + 1);
}

/**
 * Calculate total COI from common ancestors
 */
export function calculateCOI(ancestors: CommonAncestor[]): number {
  const totalContribution = ancestors.reduce(
    (sum, ancestor) => sum + ancestor.coi_contribution,
    0,
  );
  return Math.round(totalContribution * 100 * 100) / 100; // Round to 2 decimal places
}

/**
 * Sort common ancestors by importance
 * Priority: First generation appearance, then occurrence count
 */
export function sortCommonAncestors(
  ancestors: CommonAncestor[],
): CommonAncestor[] {
  return [...ancestors].sort((a, b) => {
    // First, sort by first generation (closer = more important)
    if (a.first_gen !== b.first_gen) {
      return a.first_gen - b.first_gen;
    }
    // Then by occurrence count (more = more important)
    return b.occurrence_count - a.occurrence_count;
  });
}

/**
 * Format a single ancestor's canonical linebreeding notation:
 * "<Name> <sire_gens>-<dam_gens>", e.g. "Vegas du Haut Mansard 3-3"
 * or "Karma v Ochsentor 3,5-5".
 */
export function formatAncestorNotation(ancestor: CommonAncestor): string {
  return `${ancestor.name} ${ancestor.sire_gens}-${ancestor.dam_gens}`;
}

/**
 * Canonical linebreeding summary string, sorted by closeness.
 * Matches the format breeders use in pedigree records:
 *   "Vegas du Haut Mansard 3-3, Karma v Ochsentor 3,5-5, Ursus v Batu 5-5"
 */
export function generateLinebreedingSummary(
  analysis: LinebreedingAnalysis,
): string {
  if (analysis.common_ancestors.length === 0) {
    return "None detected";
  }

  return sortCommonAncestors(analysis.common_ancestors)
    .map(formatAncestorNotation)
    .join(", ");
}

/**
 * Get color for COI gauge based on risk level
 */
export function getCOIColor(coiPercentage: number): {
  bg: string;
  text: string;
  border: string;
} {
  const level = getCOIRiskLevel(coiPercentage);

  switch (level) {
    case "low":
      return {
        bg: "var(--green-health)",
        text: "white",
        border: "var(--green-health)",
      };
    case "moderate":
      return {
        bg: "var(--gold)",
        text: "var(--gsd-black)",
        border: "var(--gold-dark)",
      };
    case "high":
      return {
        bg: "#FF8C00", // Dark orange
        text: "white",
        border: "#CC7000",
      };
    case "very-high":
      return {
        bg: "var(--rhosyn-red)",
        text: "white",
        border: "var(--rhosyn-crimson)",
      };
  }
}

/**
 * Format generation list for display
 * @example "2-3-4" => [2, 3, 4]
 */
export function parseGenerations(generations: string): number[] {
  return generations.split("-").map((g) => parseInt(g, 10));
}

/**
 * Check if linebreeding is intentional or problematic
 * Intentional linebreeding typically appears in generations 3-5
 * Close inbreeding appears in generations 1-2
 */
export function analyzeLinebreedingIntent(
  analysis: LinebreedingAnalysis,
): "none" | "intentional" | "close" | "mixed" {
  if (analysis.common_ancestors.length === 0) {
    return "none";
  }

  let hasClose = false;
  let hasDistant = false;

  for (const ancestor of analysis.common_ancestors) {
    if (ancestor.first_gen <= 2) {
      hasClose = true;
    }
    if (ancestor.first_gen >= 3) {
      hasDistant = true;
    }
  }

  if (hasClose && hasDistant) {
    return "mixed";
  }
  if (hasClose) {
    return "close";
  }
  if (hasDistant) {
    return "intentional";
  }

  return "none";
}

/**
 * Get description of linebreeding intent
 */
export function getLinebreedingIntentDescription(
  intent: "none" | "intentional" | "close" | "mixed",
): string {
  switch (intent) {
    case "none":
      return "No linebreeding detected in the pedigree.";
    case "intentional":
      return "Intentional linebreeding to quality ancestors in distant generations (3-5). This is a common breeding strategy to concentrate desirable traits.";
    case "close":
      return "Close inbreeding detected (generations 1-2). This level of inbreeding may increase genetic risks and should be carefully evaluated.";
    case "mixed":
      return "Mixed linebreeding pattern with both close and distant common ancestors. Requires careful evaluation of genetic diversity.";
  }
}
