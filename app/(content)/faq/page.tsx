import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about German Shepherds and our breeding program",
};

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-zinc-50 px-8 py-16 dark:bg-zinc-900">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-4 text-4xl font-bold text-zinc-900 dark:text-zinc-50">
          Frequently Asked Questions
        </h1>
        <p className="mb-8 text-lg text-zinc-600 dark:text-zinc-400">
          Common questions about German Shepherds and our breeding program
        </p>

        <div className="space-y-4">
          <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="mb-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              FAQ placeholder
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              PayloadCMS FAQ collection integration pending. This page will use
              SSG (Static Site Generation) for optimal performance.
            </p>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              FAQ items will be organized by category and displayed with
              expand/collapse functionality.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
