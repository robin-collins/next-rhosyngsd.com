import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Download, ArrowLeft } from "lucide-react";
import type { PedigreeResponse, PedigreeNode } from "@/lib/schemas/dog";
import { getPrimaryPhotosByDogNames, getDogPhotos } from "@/lib/dog-photos";
import { PedigreeTree } from "@/components/pedigree/PedigreeTree";
import { PrintButton } from "@/components/pedigree/PrintButton";

interface PedigreePageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PedigreePageProps): Promise<Metadata> {
  const { slug } = await params;
  const dogName = slug.replace(/-/g, " ");
  return {
    title: `${dogName} — 5-Generation Pedigree`,
    description: `Complete 5-generation pedigree for ${dogName}.`,
  };
}

async function fetchPedigree(
  slug: string,
): Promise<PedigreeResponse | null> {
  try {
    const baseUrl =
      process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/pedigree/${slug}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as PedigreeResponse;
  } catch {
    return null;
  }
}

export default async function PedigreePage({ params }: PedigreePageProps) {
  const { slug } = await params;
  const pedigree = await fetchPedigree(slug);
  if (!pedigree) notFound();

  const dogName = pedigree.target.name;

  // Collect every ancestor name (+ target) and fetch photos in one batch
  const ancestorNames = pedigree.ancestors
    .filter((a) => a.gen <= 3) // photos only needed for gen 1-3
    .map((a) => a.name);
  const [targetPhotos, ancestorPhotos] = await Promise.all([
    getDogPhotos(dogName),
    getPrimaryPhotosByDogNames(ancestorNames),
  ]);
  const heroPhoto = targetPhotos[0];

  const commonAncestorNames = new Set(
    pedigree.linebreeding.map((lb) => lb.name),
  );

  const [day, month, year] =
    pedigree.target.date_of_birth instanceof Date
      ? [
          pedigree.target.date_of_birth.getDate(),
          pedigree.target.date_of_birth.toLocaleString("en-GB", {
            month: "long",
          }),
          pedigree.target.date_of_birth.getFullYear(),
        ]
      : [null, null, null];

  return (
    <div className="bg-cream-light min-h-screen print:bg-white">
      {/* Action bar — hidden in print */}
      <div className="border-hairline bg-warm-white/80 sticky top-0 z-40 border-b backdrop-blur print:hidden">
        <div className="container mx-auto max-w-container flex items-center justify-between px-lg py-md">
          <Link
            href={`/dogs/${slug}`}
            className="text-text-secondary hover:text-rhosyn-red gap-sm inline-flex items-center text-sm font-semibold"
          >
            <ArrowLeft className="h-4 w-4" /> Back to profile
          </Link>
          <div className="gap-sm flex items-center">
            <PrintButton />
            <Link
              href={`/api/pedigree/${slug}/pdf`}
              target="_blank"
              className="bg-rhosyn-red hover:bg-rhosyn-crimson gap-sm inline-flex items-center rounded-md px-4 py-2 text-sm font-semibold text-white transition-colors"
            >
              <Download className="h-4 w-4" /> Download PDF
            </Link>
          </div>
        </div>
      </div>

      <main className="container mx-auto max-w-container px-lg py-2xl print:py-md">
        {/* Hero */}
        <header className="mb-2xl gap-xl grid grid-cols-1 md:grid-cols-[auto,1fr] md:items-end">
          <div className="border-hairline bg-warm-white relative h-[280px] w-[280px] overflow-hidden rounded-md border md:h-[320px] md:w-[320px] print:h-[200px] print:w-[200px]">
            {heroPhoto ? (
              <Image
                src={
                  heroPhoto.carouselUrl ||
                  heroPhoto.fullsizeUrl ||
                  heroPhoto.url
                }
                alt={dogName}
                fill
                sizes="320px"
                priority
                className="object-cover"
              />
            ) : (
              <div className="text-text-muted flex h-full w-full items-center justify-center text-sm tracking-wider uppercase">
                No photo available
              </div>
            )}
          </div>
          <div>
            <span className="section-label mb-md">5-Generation Pedigree</span>
            <h1 className="font-display text-text-primary text-h1 mb-sm font-semibold leading-[1.1] tracking-[-0.02em]">
              {pedigree.target.titles
                ? `${pedigree.target.titles} ${dogName}`
                : dogName}
            </h1>
            <dl className="text-text-secondary gap-y-1 gap-x-lg grid grid-cols-[auto,1fr] text-sm">
              {pedigree.target.registration_number && (
                <>
                  <dt className="text-text-muted text-xs font-semibold tracking-wider uppercase">
                    Registration
                  </dt>
                  <dd className="font-mono">
                    {pedigree.target.registration_number}
                  </dd>
                </>
              )}
              {day !== null && (
                <>
                  <dt className="text-text-muted text-xs font-semibold tracking-wider uppercase">
                    Born
                  </dt>
                  <dd>
                    {day} {month} {year}
                  </dd>
                </>
              )}
              {pedigree.target.sex && (
                <>
                  <dt className="text-text-muted text-xs font-semibold tracking-wider uppercase">
                    Sex
                  </dt>
                  <dd>{pedigree.target.sex === "M" ? "Male" : "Female"}</dd>
                </>
              )}
              {pedigree.target.sire && (
                <>
                  <dt className="text-text-muted text-xs font-semibold tracking-wider uppercase">
                    Sire
                  </dt>
                  <dd>{pedigree.target.sire}</dd>
                </>
              )}
              {pedigree.target.dam && (
                <>
                  <dt className="text-text-muted text-xs font-semibold tracking-wider uppercase">
                    Dam
                  </dt>
                  <dd>{pedigree.target.dam}</dd>
                </>
              )}
            </dl>
          </div>
        </header>

        {/* The tree itself */}
        <PedigreeTree
          target={pedigree.target}
          ancestors={pedigree.ancestors as PedigreeNode[]}
          photos={ancestorPhotos}
          commonAncestorNames={commonAncestorNames}
        />
      </main>
    </div>
  );
}

