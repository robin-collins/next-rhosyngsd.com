import type { Metadata } from "next";
import { notFound } from "next/navigation";

interface PedigreePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: PedigreePageProps): Promise<Metadata> {
  const { slug } = await params;

  // TODO: Fetch dog data from database
  const dogName = slug.replace(/-/g, " ");

  return {
    title: `Pedigree - ${dogName}`,
    description: `5-generation pedigree with linebreeding analysis for ${dogName}`,
  };
}

export default async function PedigreePage({ params }: PedigreePageProps) {
  const { slug } = await params;

  // TODO: Fetch pedigree data from database using recursive CTE
  // const pedigree = await getPedigreeWithLinebreeding(slug);
  // if (!pedigree) notFound();

  const dogName = slug.replace(/-/g, " ");

  return (
    <div className="min-h-screen bg-zinc-50 px-8 py-16 dark:bg-zinc-900">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="mb-2 text-4xl font-bold text-zinc-900 dark:text-zinc-50">
            Pedigree: {dogName}
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            5-generation pedigree with linebreeding coefficient analysis
          </p>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="space-y-6">
            <div>
              <h2 className="mb-4 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                Pedigree Tree
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Interactive pedigree visualization showing 5 generations
              </p>
              <div className="mt-4 rounded border border-dashed border-zinc-300 p-8 text-center dark:border-zinc-700">
                <p className="text-sm text-zinc-500 dark:text-zinc-500">
                  Pedigree tree component - Implementation pending
                </p>
              </div>
            </div>

            <div>
              <h2 className="mb-4 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                Linebreeding Analysis
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Coefficient of inbreeding (COI) and common ancestors
              </p>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between rounded bg-zinc-50 p-3 dark:bg-zinc-900">
                  <span className="text-zinc-700 dark:text-zinc-300">
                    5-Generation COI:
                  </span>
                  <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-50">
                    ---%
                  </span>
                </div>
                <div className="flex justify-between rounded bg-zinc-50 p-3 dark:bg-zinc-900">
                  <span className="text-zinc-700 dark:text-zinc-300">
                    Common ancestors:
                  </span>
                  <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-50">
                    ---
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
