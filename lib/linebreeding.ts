/**
 * Linebreeding Analysis Types
 *
 * The site displays linebreeding using canonical breeder notation:
 *   "<Ancestor Name> <sire_gens>-<dam_gens>"
 * e.g. "Vegas du Haut Mansard 3-3" or "Karma v Ochsentor 3,5-5".
 *
 * An ancestor is only "linebreeding" if it appears on BOTH the sire and dam
 * sides of the pedigree — a duplicate on a single side doesn't reinforce
 * traits and is not included.
 */

import { z } from "zod";

/**
 * Common Ancestor Schema
 */
export const CommonAncestorSchema = z.object({
  name: z.string(),
  name_normalized: z.string(),
  occurrence_count: z.number().int().positive(),
  generations: z.string().nullable().default(""),
  sire_gens: z.string().nullable().default(""),
  dam_gens: z.string().nullable().default(""),
  first_gen: z.number().int().min(1).max(5),
  paths: z.array(z.string()),
  coi_contribution: z.number(),
});

/**
 * Linebreeding Analysis Schema
 */
export const LinebreedingAnalysisSchema = z.object({
  coi_percentage: z.number(),
  coi_classification: z.string(),
  common_ancestors: z.array(CommonAncestorSchema),
  summary: z.string(),
});

export type CommonAncestor = z.infer<typeof CommonAncestorSchema>;
export type LinebreedingAnalysis = z.infer<typeof LinebreedingAnalysisSchema>;

/**
 * COI classification thresholds
 * Kept for API-side compatibility (summary string needs a classification).
 */
const COI_THRESHOLDS = { LOW: 6.25, MODERATE: 12.5, HIGH: 25.0 } as const;

export function classifyCOI(coiPercentage: number): string {
  if (coiPercentage === 0) return "No inbreeding detected";
  if (coiPercentage < COI_THRESHOLDS.LOW) return "Low inbreeding (<6.25%)";
  if (coiPercentage < COI_THRESHOLDS.MODERATE)
    return "Moderate inbreeding (6.25-12.5%)";
  if (coiPercentage < COI_THRESHOLDS.HIGH)
    return "High inbreeding (12.5-25%)";
  return "Very high inbreeding (>25%)";
}

/**
 * Format a single ancestor using canonical notation:
 *   "Vegas du Haut Mansard 3-3"
 */
export function formatAncestorNotation(ancestor: CommonAncestor): string {
  return `${ancestor.name} ${ancestor.sire_gens ?? ""}-${ancestor.dam_gens ?? ""}`;
}

/**
 * Sort by closest pairing first (lowest first_gen), then by occurrence count.
 */
export function sortCommonAncestors(
  ancestors: CommonAncestor[],
): CommonAncestor[] {
  return [...ancestors].sort((a, b) => {
    if (a.first_gen !== b.first_gen) return a.first_gen - b.first_gen;
    return b.occurrence_count - a.occurrence_count;
  });
}

/**
 * Canonical linebreeding summary string.
 * e.g. "Vegas du Haut Mansard 3-3, Karma v Ochsentor 3,5-5, Ursus v Batu 5-5"
 */
export function generateLinebreedingSummary(
  analysis: LinebreedingAnalysis,
): string {
  if (analysis.common_ancestors.length === 0) return "None detected";
  return sortCommonAncestors(analysis.common_ancestors)
    .map(formatAncestorNotation)
    .join(", ");
}
