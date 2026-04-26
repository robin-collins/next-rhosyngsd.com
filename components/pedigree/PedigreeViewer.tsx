"use client";

import { useEffect, useState, useCallback } from "react";
import { usePedigreeStore } from "@/lib/stores/pedigree";
import { type PedigreeResponse, type PedigreeNode } from "@/lib/schemas/dog";
import { PedigreeChart } from "./PedigreeChart";

interface PedigreeViewerProps {
  slug: string;
  initialData?: PedigreeResponse;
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

/**
 * PedigreeViewer — 5-generation pedigree chart.
 * No linebreeding panel here — that lives separately on the page.
 */
export function PedigreeViewer({ slug, initialData }: PedigreeViewerProps) {
  const [loading, setLoading] = useState(!initialData);
  const [error, setError] = useState<string | null>(null);
  const [pedigreeResponse, setPedigreeResponse] =
    useState<PedigreeResponse | null>(initialData || null);

  const { setPedigree, generations, setGenerations } = usePedigreeStore();

  const fetchPedigree = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`/api/pedigree/${slug}`);
      if (!response.ok) {
        throw new Error(
          response.status === 404 ? "Dog not found" : "Failed to fetch pedigree",
        );
      }
      const data: PedigreeResponse = await response.json();
      setPedigreeResponse(data);
      setPedigree([data.target, ...data.ancestors]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load pedigree");
    } finally {
      setLoading(false);
    }
  }, [slug, setPedigree]);

  useEffect(() => {
    if (!initialData) {
      fetchPedigree();
    } else {
      setPedigree([initialData.target, ...initialData.ancestors]);
    }
  }, [initialData, fetchPedigree, setPedigree]);

  const handleNodeClick = useCallback((node: PedigreeNode) => {
    window.open(`/dogs/${slugify(node.name)}`, "_blank");
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-xl">
        <div className="border-rhosyn-red h-10 w-10 animate-spin rounded-full border-b-2" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-text-muted p-md text-sm">
        Unable to load pedigree: {error}
      </div>
    );
  }

  if (!pedigreeResponse) {
    return (
      <div className="text-text-muted p-md text-sm">
        No pedigree data available.
      </div>
    );
  }

  const commonAncestorNames = new Set(
    pedigreeResponse.linebreeding.map((lb) => lb.name),
  );

  const visibleNodes = [
    pedigreeResponse.target,
    ...pedigreeResponse.ancestors,
  ].filter((n) => n.gen <= generations);

  return (
    <div className="space-y-md">
      {/* Controls */}
      <div className="gap-md flex items-center justify-between">
        <label className="text-text-muted gap-sm flex items-center text-xs font-semibold tracking-[0.15em] uppercase">
          Generations
          <select
            value={generations}
            onChange={(e) => setGenerations(parseInt(e.target.value, 10))}
            className="border-hairline text-text-primary focus:border-rhosyn-red rounded border bg-white px-2 py-1 text-sm normal-case tracking-normal focus:outline-none"
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <div className="text-text-muted text-xs">
          {visibleNodes.length - 1} ancestors
        </div>
      </div>

      {/* Chart */}
      <PedigreeChart
        nodes={visibleNodes}
        commonAncestorNames={commonAncestorNames}
        onNodeClick={handleNodeClick}
        maxGenerations={generations}
      />
    </div>
  );
}
