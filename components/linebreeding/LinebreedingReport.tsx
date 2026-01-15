"use client";

/**
 * Linebreeding Report Component
 *
 * Complete linebreeding analysis display including:
 * - COI (Coefficient of Inbreeding) gauge
 * - Common ancestors list with occurrence count
 * - Generation paths where ancestors appear
 * - Risk assessment and interpretation
 */

import React, { useEffect, useState } from "react";
import COIGauge from "./COIGauge";
import CommonAncestorCard, { PathLegend } from "./CommonAncestorCard";
import type { LinebreedingAnalysis } from "@/lib/linebreeding";
import {
  sortCommonAncestors,
  analyzeLinebreedingIntent,
  getLinebreedingIntentDescription,
} from "@/lib/linebreeding";

interface LinebreedingReportProps {
  dogName: string;
  initialData?: LinebreedingAnalysis;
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
    // If we have initial data, don't fetch
    if (initialData) {
      return;
    }

    // Fetch linebreeding analysis
    const fetchAnalysis = async () => {
      try {
        setLoading(true);
        setError(null);

        const slug = encodeURIComponent(dogName);
        const response = await fetch(`/api/linebreeding/${slug}`);

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error(
              "No pedigree data available for linebreeding analysis",
            );
          }
          throw new Error("Failed to load linebreeding analysis");
        }

        const data = await response.json();
        setAnalysis(data);
      } catch (err) {
        console.error("Error fetching linebreeding analysis:", err);
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalysis();
  }, [dogName, initialData]);

  // Loading state
  if (loading) {
    return (
      <div className="w-full py-12">
        <div className="flex flex-col items-center justify-center gap-4">
          <div className="h-16 w-16 animate-spin rounded-full border-4 border-[var(--rhosyn-red)] border-t-transparent" />
          <p className="text-muted">Analyzing linebreeding...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !analysis) {
    return (
      <div className="w-full py-12">
        <div className="mx-auto max-w-md text-center">
          <div className="mb-4 text-4xl">⚠️</div>
          <h3 className="mb-2 text-xl font-semibold text-[var(--text-primary)]">
            Unable to Load Analysis
          </h3>
          <p className="text-muted">
            {error ?? "No linebreeding data available for this dog."}
          </p>
        </div>
      </div>
    );
  }

  const sortedAncestors = sortCommonAncestors(analysis.common_ancestors);
  const intent = analyzeLinebreedingIntent(analysis);
  const intentDescription = getLinebreedingIntentDescription(intent);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="section-label mb-4 justify-center">
          Linebreeding Analysis
        </div>
        <h2 className="mb-2 text-3xl font-semibold md:text-4xl">
          Coefficient of Inbreeding
        </h2>
        <p className="text-muted mx-auto max-w-2xl">
          Analysis of common ancestors appearing multiple times within a
          5-generation pedigree. This helps identify intentional linebreeding
          patterns and assess genetic diversity.
        </p>
      </div>

      {/* COI Gauge */}
      <div className="flex justify-center py-6">
        <COIGauge
          coiPercentage={analysis.coi_percentage}
          classification={analysis.coi_classification}
          size="large"
        />
      </div>

      {/* Summary */}
      <div className="mx-auto max-w-3xl">
        <div className="rounded-r-lg border-l-4 border-[var(--rhosyn-red)] bg-[var(--cream)] p-6">
          <h3 className="mb-2 text-lg font-semibold">Summary</h3>
          <p className="leading-relaxed text-[var(--text-secondary)]">
            {analysis.summary}
          </p>
        </div>
      </div>

      {/* Linebreeding Intent Analysis */}
      {intent !== "none" && (
        <div className="mx-auto max-w-3xl">
          <div
            className={`rounded-r-lg border-l-4 p-6 ${
              intent === "intentional"
                ? "border-[var(--green-health)] bg-[#F0F8FF]"
                : intent === "close"
                  ? "border-[var(--rhosyn-red)] bg-[#FFF5F5]"
                  : "border-[var(--gold)] bg-[#FFFDF0]"
            }`}
          >
            <h3 className="mb-2 text-lg font-semibold">
              {intent === "intentional"
                ? "Intentional Linebreeding"
                : intent === "close"
                  ? "Close Inbreeding Detected"
                  : "Mixed Linebreeding Pattern"}
            </h3>
            <p className="leading-relaxed text-[var(--text-secondary)]">
              {intentDescription}
            </p>
          </div>
        </div>
      )}

      {/* Common Ancestors */}
      {sortedAncestors.length > 0 ? (
        <div className="mx-auto max-w-4xl">
          <div className="mb-6">
            <h3 className="mb-2 text-2xl font-semibold">Common Ancestors</h3>
            <p className="text-muted">
              Dogs appearing multiple times in the pedigree, ranked by
              generation and occurrence count.
            </p>
          </div>

          <div className="space-y-4">
            {sortedAncestors.map((ancestor, idx) => (
              <CommonAncestorCard
                key={ancestor.name_normalized}
                ancestor={ancestor}
                rank={idx + 1}
              />
            ))}
          </div>

          {/* Path Legend */}
          <div className="mt-6">
            <PathLegend />
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-2xl py-12 text-center">
          <div className="mb-4 text-6xl">✓</div>
          <h3 className="mb-2 text-2xl font-semibold">
            No Linebreeding Detected
          </h3>
          <p className="text-muted">
            This dog has no common ancestors appearing multiple times within the
            5-generation pedigree. This indicates good genetic diversity.
          </p>
        </div>
      )}

      {/* Educational Information */}
      <div className="mx-auto max-w-3xl border-t border-gray-200 pt-8">
        <h3 className="mb-4 text-xl font-semibold">About Linebreeding</h3>
        <div className="space-y-4 text-[var(--text-secondary)]">
          <p>
            <strong>Linebreeding</strong> is the breeding practice of mating
            related dogs to concentrate specific desirable traits. When done
            carefully with quality ancestors, it can help establish consistent
            type and characteristics.
          </p>
          <p>
            The <strong>Coefficient of Inbreeding (COI)</strong> measures the
            probability that a dog has inherited identical genes from both
            parents. It is calculated based on common ancestors and their
            generations.
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <h4 className="mb-2 font-semibold text-[var(--text-primary)]">
                Low COI (&lt;6.25%)
              </h4>
              <p className="text-sm">
                Indicates good genetic diversity. Minimal to no linebreeding.
                This is generally considered ideal for long-term breed health.
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <h4 className="mb-2 font-semibold text-[var(--text-primary)]">
                Moderate COI (6.25-12.5%)
              </h4>
              <p className="text-sm">
                Acceptable level of linebreeding when done to quality ancestors.
                Common in show breeding to maintain type and characteristics.
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <h4 className="mb-2 font-semibold text-[var(--text-primary)]">
                High COI (12.5-25%)
              </h4>
              <p className="text-sm">
                Significant inbreeding that should be carefully evaluated. May
                increase risk of genetic issues. Requires careful health
                screening.
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <h4 className="mb-2 font-semibold text-[var(--text-primary)]">
                Very High COI (&gt;25%)
              </h4>
              <p className="text-sm">
                Close inbreeding with elevated genetic risks. This level is
                generally not recommended except in very specific circumstances
                with extensive health testing.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
