"use client";

/**
 * Dynamic Import Wrapper for LinebreedingReport
 *
 * This component lazy-loads the LinebreedingReport to improve initial page load performance.
 * The linebreeding report is computationally expensive and includes:
 * - COI (Coefficient of Inbreeding) calculations
 * - Complex ancestor analysis
 * - Data visualization components
 *
 * By loading it dynamically, we reduce the initial bundle size and improve Time to Interactive.
 */

import dynamic from "next/dynamic";
import type { LinebreedingAnalysis } from "@/lib/linebreeding";

// Dynamic import with loading state
const LinebreedingReport = dynamic(() => import("./LinebreedingReport"), {
  loading: () => (
    <div className="w-full py-12">
      <div className="flex flex-col items-center justify-center gap-4">
        <div className="h-16 w-16 animate-spin rounded-full border-4 border-[var(--rhosyn-red)] border-t-transparent" />
        <p className="text-muted">Loading linebreeding analysis...</p>
      </div>
    </div>
  ),
  ssr: false, // Client-side only for better server performance
});

interface LinebreedingReportDynamicProps {
  dogName: string;
  initialData?: LinebreedingAnalysis;
}

/**
 * Wrapper component for dynamic LinebreedingReport
 */
export default function LinebreedingReportDynamic({
  dogName,
  initialData,
}: LinebreedingReportDynamicProps) {
  return <LinebreedingReport dogName={dogName} initialData={initialData} />;
}
