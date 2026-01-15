"use client";

/**
 * Dynamic Import Wrapper for PedigreeViewer
 *
 * This component lazy-loads the PedigreeViewer to improve initial page load performance.
 * The pedigree viewer is a heavy component that includes:
 * - Complex state management (Zustand)
 * - Recursive rendering for 5 generations
 * - Interactive chart components
 *
 * By loading it dynamically, we reduce the initial bundle size.
 */

import dynamic from "next/dynamic";
import { type PedigreeResponse } from "@/lib/schemas/dog";

// Dynamic import with loading state
const PedigreeViewer = dynamic(
  () =>
    import("./PedigreeViewer").then((mod) => ({ default: mod.PedigreeViewer })),
  {
    loading: () => (
      <div className="flex items-center justify-center p-12">
        <div className="space-y-4 text-center">
          <div className="border-rhosyn-red mx-auto h-12 w-12 animate-spin rounded-full border-b-2"></div>
          <p className="text-gray-600">Loading pedigree viewer...</p>
        </div>
      </div>
    ),
    ssr: false, // Only load on client side for better server performance
  },
);

interface PedigreeViewerDynamicProps {
  slug: string;
  initialData?: PedigreeResponse;
}

/**
 * Wrapper component for dynamic PedigreeViewer
 */
export default function PedigreeViewerDynamic({
  slug,
  initialData,
}: PedigreeViewerDynamicProps) {
  return <PedigreeViewer slug={slug} initialData={initialData} />;
}
