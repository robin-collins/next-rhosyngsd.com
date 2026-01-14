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

import React from "react";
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
    <div className="border border-gray-200 rounded-lg p-4 hover:border-[var(--rhosyn-red)] transition-colors bg-white shadow-sm">
      <div className="flex items-start gap-4">
        {/* Rank Badge (if provided) */}
        {rank !== undefined && (
          <div className="flex-shrink-0">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white"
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
        <div className="flex-1 min-w-0">
          {/* Name and Link */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <Link
              href={`/dogs/${slug}`}
              className="text-lg font-semibold text-[var(--rhosyn-red)] hover:text-[var(--rhosyn-crimson)] transition-colors"
            >
              {ancestor.name}
            </Link>
            <div className="flex-shrink-0 px-3 py-1 rounded-full bg-[var(--rose-tint)] text-[var(--rhosyn-red)] text-sm font-semibold">
              {ancestor.occurrence_count}x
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
                  className="px-2 py-1 rounded bg-[var(--soft-gray)] text-[var(--text-secondary)] font-medium"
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
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--cream)] border border-[var(--gsd-tan)]"
                  >
                    <code className="text-xs font-mono text-[var(--text-primary)]">
                      {path}
                    </code>
                    <span className="text-xs text-muted">
                      {formatPath(path)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* COI Contribution */}
            <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
              <span className="text-muted font-medium">
                COI contribution:
              </span>
              <span className="font-semibold text-[var(--text-primary)]">
                {coiContributionPercent}%
              </span>
              <span className="text-xs text-muted">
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
    <div className="bg-[var(--cream)] border border-[var(--gsd-tan)] rounded-lg p-4">
      <h4 className="font-semibold text-sm text-[var(--text-primary)] mb-2">
        Path Notation Guide
      </h4>
      <div className="space-y-1 text-sm text-[var(--text-secondary)]">
        <div className="flex items-center gap-2">
          <code className="px-2 py-0.5 bg-white rounded text-xs font-mono">S</code>
          <span>= Sire (father)</span>
        </div>
        <div className="flex items-center gap-2">
          <code className="px-2 py-0.5 bg-white rounded text-xs font-mono">D</code>
          <span>= Dam (mother)</span>
        </div>
        <div className="flex items-center gap-2">
          <code className="px-2 py-0.5 bg-white rounded text-xs font-mono">SS</code>
          <span>= Sire&apos;s Sire (paternal grandfather)</span>
        </div>
        <div className="flex items-center gap-2">
          <code className="px-2 py-0.5 bg-white rounded text-xs font-mono">DSD</code>
          <span>= Dam&apos;s Sire&apos;s Dam</span>
        </div>
      </div>
    </div>
  );
}
