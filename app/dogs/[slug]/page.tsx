import type { Metadata } from "next";
import { notFound } from "next/navigation";

interface DogProfilePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: DogProfilePageProps): Promise<Metadata> {
  const { slug } = await params;

  // TODO: Fetch dog data from database
  const dogName = slug.replace(/-/g, " ");

  return {
    title: dogName,
    description: `View pedigree information for ${dogName}`,
  };
}

export default async function DogProfilePage({ params }: DogProfilePageProps) {
  const { slug } = await params;

  // TODO: Fetch dog data from database
  // const dog = await getDogBySlug(slug);
  // if (!dog) notFound();

  const dogName = slug.replace(/-/g, " ");

  return (
    <div className="min-h-screen bg-zinc-50 px-8 py-16 dark:bg-zinc-900">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-4 text-4xl font-bold text-zinc-900 dark:text-zinc-50">
          {dogName}
        </h1>
        <div className="rounded-lg border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-zinc-600 dark:text-zinc-400">
            Dog profile page - Database integration pending
          </p>
          <div className="mt-6 space-y-4">
            <div>
              <h2 className="mb-2 font-semibold text-zinc-900 dark:text-zinc-50">
                Basic Information
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Name, registration, sex, color, etc.
              </p>
            </div>
            <div>
              <h2 className="mb-2 font-semibold text-zinc-900 dark:text-zinc-50">
                Pedigree
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                5-generation pedigree with linebreeding analysis
              </p>
            </div>
            <div>
              <h2 className="mb-2 font-semibold text-zinc-900 dark:text-zinc-50">
                Photos
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Gallery of dog photos
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
