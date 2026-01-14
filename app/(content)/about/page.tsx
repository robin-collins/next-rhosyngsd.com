import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description: "About Rhosyn German Shepherds - Our history, philosophy, and breeding program",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-zinc-50 px-8 py-16 dark:bg-zinc-900">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-4 text-4xl font-bold text-zinc-900 dark:text-zinc-50">
          About Rhosyn German Shepherds
        </h1>
        <p className="mb-8 text-lg text-zinc-600 dark:text-zinc-400">
          Our history, breeding philosophy, and commitment to excellence
        </p>

        <div className="space-y-6">
          <div className="rounded-lg border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="mb-4 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              Our History
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400">
              Content placeholder - PayloadCMS integration pending
            </p>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="mb-4 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              Breeding Philosophy
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400">
              Content placeholder - PayloadCMS integration pending
            </p>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="mb-4 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              Our Facility
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400">
              Content placeholder - PayloadCMS integration pending
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
