import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Articles",
  description: "Educational articles about German Shepherds, breeding, and care",
};

export default function ArticlesPage() {
  return (
    <div className="min-h-screen bg-zinc-50 px-8 py-16 dark:bg-zinc-900">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-4 text-4xl font-bold text-zinc-900 dark:text-zinc-50">
          Articles
        </h1>
        <p className="mb-8 text-lg text-zinc-600 dark:text-zinc-400">
          Educational content about German Shepherds, breeding practices, and
          dog care
        </p>

        <div className="rounded-lg border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-zinc-600 dark:text-zinc-400">
            Articles listing page - PayloadCMS integration pending
          </p>
          <div className="mt-6">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              This page will display a list of articles from the PayloadCMS
              articles collection.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
