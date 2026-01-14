import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Home",
};

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-zinc-900">
      <main className="flex min-h-screen w-full max-w-4xl flex-col items-center justify-center px-8 py-16">
        <div className="text-center">
          <h1 className="mb-6 text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Rhosyn German Shepherds
          </h1>
          <p className="mb-8 text-xl text-zinc-600 dark:text-zinc-400">
            Premium German Shepherd breeding with comprehensive pedigree
            database
          </p>
          <div className="inline-block rounded-lg bg-zinc-200 px-6 py-3 dark:bg-zinc-800">
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Website under construction
            </p>
          </div>
        </div>

        <div className="mt-16 grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="mb-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              Comprehensive Database
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Over 53,000 pedigree records spanning 5+ generations
            </p>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="mb-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              Linebreeding Analysis
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Advanced genetic tracking and coefficient of inbreeding
              calculations
            </p>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="mb-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              Champion Bloodlines
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Carefully selected breeding program with champion heritage
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
