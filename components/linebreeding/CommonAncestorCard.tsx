"use client";

/**
 * Common Ancestor Card Component
 *
 * Displays information about a dog that appears multiple times in a pedigree:
 * - Dog name with link to their profile
 * - Number of occurrences
 * - Generation paths (e.g., "SS, DS, DSD")
 * - Contribution to overall COI
 */

import Link from "next/link";
import type { CommonAncestor } from "@/lib/linebreeding";
import {
  formatPath,
  getGenerationLabel,
  parseGenerations,
} from "@/lib/linebreeding";

interface CommonAncestorCardProps {
  ancestor: CommonAncestor;
  rank?: number;
}

export default function CommonAncestorCard({
  ancestor,
  rank,
}: CommonAncestorCardProps) {
  const generations = parseGenerations(ancestor.generations);
  const slug = encodeURIComponent(ancestor.name);

  // Calculate percentage contribution to COI
  const coiContributionPercent = (ancestor.coi_contribution * 100).toFixed(2);

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-colors hover:border-[var(--rhosyn-red)]">
      <div className="flex items-start gap-4">
        {/* Rank Badge (if provided) */}
        {rank !== undefined && (
          <div className="flex-shrink-0">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-full font-bold text-white"
              style={{
                backgroundColor:
                  rank === 1
                    ? "var(--gold)"
                    : rank === 2
                      ? "var(--gold-light)"
                      : "var(--gsd-tan)",
              }}
            >
              {rank}
            </div>
          </div>
        )}

        {/* Ancestor Information */}
        <div className="min-w-0 flex-1">
          {/* Name and canonical notation */}
          <div className="mb-2 flex items-start justify-between gap-2">
            <Link
              href={`/dogs/${slug}`}
              className="text-lg font-semibold text-[var(--rhosyn-red)] transition-colors hover:text-[var(--rhosyn-crimson)]"
            >
              {ancestor.name}
            </Link>
            <div
              className="bg-rose-tint text-rhosyn-red border-rhosyn-red/20 flex-shrink-0 rounded-pill border px-3 py-1 font-mono text-sm font-semibold"
              title="Sire-side generations — Dam-side generations"
            >
              {ancestor.sire_gens}-{ancestor.dam_gens}
            </div>
          </div>

          {/* Generation Information */}
          <div className="space-y-2 text-sm">
            {/* Generations */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-muted font-medium">Appears in:</span>
              {generations.map((gen) => (
                <span
                  key={gen}
                  className="rounded bg-[var(--soft-gray)] px-2 py-1 font-medium text-[var(--text-secondary)]"
                >
                  {getGenerationLabel(gen)}
                </span>
              ))}
            </div>

            {/* Paths */}
            <div className="space-y-1">
              <div className="text-muted font-medium">Lineage paths:</div>
              <div className="flex flex-wrap gap-2">
                {ancestor.paths.map((path, idx) => (
                  <div
                    key={idx}
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--gsd-tan)] bg-[var(--cream)] px-3 py-1"
                  >
                    <code className="font-mono text-xs text-[var(--text-primary)]">
                      {path}
                    </code>
                    <span className="text-muted text-xs">
                      {formatPath(path)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* COI Contribution */}
            <div className="flex items-center gap-2 border-t border-gray-100 pt-2">
              <span className="text-muted font-medium">COI contribution:</span>
              <span className="font-semibold text-[var(--text-primary)]">
                {coiContributionPercent}%
              </span>
              <span className="text-muted text-xs">
                ({(ancestor.coi_contribution * 100).toFixed(4)}% coefficient)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Path Legend Component
 * Explains the S/D notation used in paths
 */
export function PathLegend() {
  return (
    <div className="rounded-lg border border-[var(--gsd-tan)] bg-[var(--cream)] p-4">
      <h4 className="mb-2 text-sm font-semibold text-[var(--text-primary)]">
        Path Notation Guide
      </h4>
      <div className="space-y-1 text-sm text-[var(--text-secondary)]">
        <div className="flex items-center gap-2">
          <code className="rounded bg-white px-2 py-0.5 font-mono text-xs">
            S
          </code>
          <span>= Sire (father)</span>
        </div>
        <div className="flex items-center gap-2">
          <code className="rounded bg-white px-2 py-0.5 font-mono text-xs">
            D
          </code>
          <span>= Dam (mother)</span>
        </div>
        <div className="flex items-center gap-2">
          <code className="rounded bg-white px-2 py-0.5 font-mono text-xs">
            SS
          </code>
          <span>= Sire&apos;s Sire (paternal grandfather)</span>
        </div>
        <div className="flex items-center gap-2">
          <code className="rounded bg-white px-2 py-0.5 font-mono text-xs">
            DSD
          </code>
          <span>= Dam&apos;s Sire&apos;s Dam</span>
        </div>
      </div>
    </div>
  );
}
