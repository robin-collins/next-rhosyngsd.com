import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "News",
  description: "Latest news and updates from Rhosyn German Shepherds",
};

export default function NewsPage() {
  return (
    <div className="min-h-screen bg-zinc-50 px-8 py-16 dark:bg-zinc-900">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-4 text-4xl font-bold text-zinc-900 dark:text-zinc-50">
          News
        </h1>
        <p className="mb-8 text-lg text-zinc-600 dark:text-zinc-400">
          Latest updates, announcements, and news from our kennel
        </p>

        <div className="rounded-lg border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-zinc-600 dark:text-zinc-400">
            News listing page - PayloadCMS integration pending
          </p>
          <div className="mt-6">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              This page will display news items from the PayloadCMS news
              collection.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
