"use client";

/**
 * Linebreeding Report
 *
 * Shows ONLY the canonical breeder notation, e.g.
 *   Vegas du Haut Mansard 3-3, Karma v Ochsentor 3,5-5, Ursus v Batu 5-5
 *
 * Each ancestor name links to their profile. No COI gauge, no educational
 * content, no common-ancestors cards — the breeder notation stands alone.
 */

import Link from "next/link";
import { useEffect, useState } from "react";
import type { LinebreedingAnalysis } from "@/lib/linebreeding";
import { sortCommonAncestors } from "@/lib/linebreeding";

interface LinebreedingReportProps {
  dogName: string;
  initialData?: LinebreedingAnalysis;
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function LinebreedingReport({
  dogName,
  initialData,
}: LinebreedingReportProps) {
  const [analysis, setAnalysis] = useState<LinebreedingAnalysis | null>(
    initialData ?? null,
  );
  const [loading, setLoading] = useState(!initialData);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) return;
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch(
          `/api/linebreeding/${encodeURIComponent(dogName)}`,
        );
        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? "No pedigree data available for linebreeding analysis"
              : "Failed to load linebreeding analysis",
          );
        }
        const data = (await response.json()) as LinebreedingAnalysis;
        if (!cancelled) setAnalysis(data);
      } catch (err) {
        if (!cancelled)
          setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [dogName, initialData]);

  if (loading) {
    return <p className="text-text-muted text-sm">Analysing linebreeding…</p>;
  }

  if (error || !analysis) {
    return (
      <p className="text-text-muted text-sm">
        {error ?? "No linebreeding data available."}
      </p>
    );
  }

  const ancestors = sortCommonAncestors(analysis.common_ancestors);

  if (ancestors.length === 0) {
    return (
      <p className="text-text-secondary font-display text-lg italic">
        None detected.
      </p>
    );
  }

  return (
    <p className="font-display text-text-primary text-xl leading-relaxed md:text-2xl">
      {ancestors.map((a, i) => (
        <span key={a.name_normalized}>
          <Link
            href={`/dogs/${slugify(a.name)}`}
            className="text-rhosyn-red hover:text-rhosyn-crimson underline decoration-[var(--rhosyn-red)]/30 underline-offset-4 transition-colors hover:decoration-[var(--rhosyn-crimson)]"
          >
            {a.name}
          </Link>{" "}
          <span className="text-text-secondary font-mono text-base">
            {a.sire_gens ?? ""}-{a.dam_gens ?? ""}
          </span>
          {i < ancestors.length - 1 ? ", " : ""}
        </span>
      ))}
    </p>
  );
}
