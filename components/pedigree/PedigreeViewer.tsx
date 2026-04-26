"use client";

import { useEffect, useState, useCallback } from "react";
import { usePedigreeStore } from "@/lib/stores/pedigree";
import { type PedigreeResponse, type PedigreeNode } from "@/lib/schemas/dog";
import { PedigreeChart } from "./PedigreeChart";

interface PedigreeViewerProps {
  slug: string;
  initialData?: PedigreeResponse;
}

/**
 * PedigreeViewer - Main pedigree component
 *
 * Features:
 * - Tree view layout (5 generations)
 * - Expandable/collapsible nodes
 * - Click to view dog details
 * - Highlight common ancestors (linebreeding)
 * - Manages state with Zustand store
 */
export function PedigreeViewer({ slug, initialData }: PedigreeViewerProps) {
  const [loading, setLoading] = useState(!initialData);
  const [error, setError] = useState<string | null>(null);
  const [pedigreeResponse, setPedigreeResponse] =
    useState<PedigreeResponse | null>(initialData || null);

  const { setPedigree, generations, setGenerations, expandAll, collapseAll } =
    usePedigreeStore();

  // Fetch pedigree data from API
  const fetchPedigree = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/pedigree/${slug}`);

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Dog not found");
        }
        throw new Error("Failed to fetch pedigree");
      }

      const data: PedigreeResponse = await response.json();
      setPedigreeResponse(data);

      // Update Zustand store
      setPedigree([data.target, ...data.ancestors]);
    } catch (err) {
      console.error("Error fetching pedigree:", err);
      setError(err instanceof Error ? err.message : "Failed to load pedigree");
    } finally {
      setLoading(false);
    }
  }, [slug, setPedigree]);

  // Load data on mount if not provided
  useEffect(() => {
    if (!initialData) {
      fetchPedigree();
    } else {
      setPedigree([initialData.target, ...initialData.ancestors]);
    }
  }, [initialData, fetchPedigree, setPedigree]);

  // Handle node click (navigate to dog details)
  const handleNodeClick = useCallback((node: PedigreeNode) => {
    const dogSlug = node.name.toLowerCase().replace(/\s+/g, "-");
    window.open(`/dogs/${dogSlug}`, "_blank");
  }, []);

  // Common ancestor names for highlighting
  const commonAncestorNames = new Set(
    pedigreeResponse?.linebreeding.map((lb) => lb.name) || [],
  );

  // Filter nodes by generation setting
  const visibleNodes = pedigreeResponse
    ? [pedigreeResponse.target, ...pedigreeResponse.ancestors].filter(
        (node) => node.gen <= generations,
      )
    : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="space-y-4 text-center">
          <div className="border-rhosyn-red mx-auto h-12 w-12 animate-spin rounded-full border-b-2"></div>
          <p className="text-gray-600">Loading pedigree...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
        <div className="mb-2 text-lg font-semibold text-red-900">
          Error Loading Pedigree
        </div>
        <p className="text-red-700">{error}</p>
        <button
          onClick={fetchPedigree}
          className="mt-4 rounded bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!pedigreeResponse) {
    return (
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-6 text-center">
        <p className="text-gray-600">No pedigree data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
        {/* Generation selector */}
        <div className="flex items-center gap-3">
          <label
            htmlFor="generations"
            className="text-sm font-medium text-gray-700"
          >
            Generations:
          </label>
          <select
            id="generations"
            value={generations}
            onChange={(e) => setGenerations(parseInt(e.target.value, 10))}
            className="focus:border-rhosyn-red focus:ring-rhosyn-red focus:ring-opacity-50 rounded border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-900 hover:border-gray-400 focus:ring-2 focus:outline-none"
          >
            <option value={1}>1 Generation</option>
            <option value={2}>2 Generations</option>
            <option value={3}>3 Generations</option>
            <option value={4}>4 Generations</option>
            <option value={5}>5 Generations</option>
          </select>
        </div>

        {/* Expand/Collapse controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={expandAll}
            className="rounded border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
          >
            Expand All
          </button>
          <button
            onClick={collapseAll}
            className="rounded border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
          >
            Collapse All
          </button>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 text-sm">
          <div className="text-gray-600">
            Total:{" "}
            <span className="font-semibold text-gray-900">
              {visibleNodes.length}
            </span>{" "}
            dogs
          </div>
          {pedigreeResponse.linebreeding.length > 0 && (
            <div className="text-gray-600">
              Common ancestors:{" "}
              <span className="text-gold font-semibold">
                {pedigreeResponse.linebreeding.length}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Pedigree chart */}
      <PedigreeChart
        nodes={visibleNodes}
        commonAncestorNames={commonAncestorNames}
        onNodeClick={handleNodeClick}
        maxGenerations={generations}
      />

      {/* Linebreeding summary */}
      {pedigreeResponse.linebreeding.length > 0 && (
        <div className="border-gold bg-cream rounded-lg border p-6">
          <h3 className="text-gsd-black mb-3 text-lg font-semibold">
            Linebreeding Analysis
          </h3>
          <div className="space-y-2">
            <div className="text-sm text-gray-700">
              <span className="font-medium">Summary:</span>{" "}
              {pedigreeResponse.linebreeding_summary}
            </div>
            <div className="mt-4">
              <div className="mb-2 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                Common Ancestors
              </div>
              <div className="space-y-1.5">
                {pedigreeResponse.linebreeding.map((lb) => (
                  <div
                    key={lb.name}
                    className="flex items-center justify-between rounded bg-white px-3 py-2 text-sm"
                  >
                    <span className="font-medium text-gray-900">{lb.name}</span>
                    <span
                      className="font-mono text-xs text-[var(--rhosyn-crimson)]"
                      title="Sire-side generations — Dam-side generations"
                    >
                      {lb.lb_gens}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* No linebreeding message */}
      {pedigreeResponse.linebreeding.length === 0 && (
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-6 text-center">
          <p className="text-sm text-gray-600">
            No linebreeding detected in {generations}-generation pedigree
          </p>
        </div>
      )}
    </div>
  );
}
