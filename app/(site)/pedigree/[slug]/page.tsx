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

  const ancestorNames = pedigree.ancestors
    .filter((a) => a.gen <= 3)
    .map((a) => a.name);
  const [targetPhotos, ancestorPhotos] = await Promise.all([
    getDogPhotos(dogName),
    getPrimaryPhotosByDogNames(ancestorNames),
  ]);
  const heroPhoto = targetPhotos[0];

  const commonAncestorNames = new Set(
    pedigree.linebreeding.map((lb) => lb.name),
  );

  const formattedDOB =
    pedigree.target.date_of_birth instanceof Date
      ? pedigree.target.date_of_birth.toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : null;

  // Metadata rows for the compact card below the hero
  const metaRows: Array<{ label: string; value: React.ReactNode }> = [];
  if (pedigree.target.registration_number) {
    metaRows.push({
      label: "Registration",
      value: (
        <span className="font-mono">{pedigree.target.registration_number}</span>
      ),
    });
  }
  if (pedigree.target.sex) {
    metaRows.push({
      label: "Sex",
      value: pedigree.target.sex === "M" ? "Male" : "Female",
    });
  }
  if (formattedDOB) metaRows.push({ label: "Born", value: formattedDOB });
  if (pedigree.target.sire) {
    metaRows.push({ label: "Sire", value: pedigree.target.sire });
  }
  if (pedigree.target.dam) {
    metaRows.push({ label: "Dam", value: pedigree.target.dam });
  }

  return (
    <div className="bg-cream-light min-h-screen pb-16 md:pb-24 print:bg-white print:pb-0">
      {/* Spacer to clear the fixed LandingHeader (~98px) */}
      <div className="h-[98px] print:hidden" aria-hidden="true" />

      {/* Action bar — hidden in print, anchored (not sticky) */}
      <div className="border-hairline bg-warm-white border-b print:hidden">
        <div className="container mx-auto max-w-container flex items-center justify-between px-lg py-3">
          <Link
            href={`/dogs/${slug}`}
            className="text-text-secondary hover:text-rhosyn-red inline-flex items-center gap-2 text-sm font-semibold"
          >
            <ArrowLeft className="h-4 w-4" /> Back to profile
          </Link>
          <div className="flex items-center gap-2">
            <PrintButton />
            <Link
              href={`/api/pedigree/${slug}/pdf`}
              target="_blank"
              className="bg-rhosyn-red hover:bg-rhosyn-crimson inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold text-white transition-colors"
            >
              <Download className="h-4 w-4" /> Download PDF
            </Link>
          </div>
        </div>
      </div>

      <main className="container mx-auto max-w-container px-lg pt-8 pb-2xl md:pt-12 md:pb-3xl print:p-0">
        {/* Cinematic full-width hero with overlaid name (screen only) */}
        <header className="pedigree-hero relative mb-6 overflow-hidden rounded-lg">
          <div className="bg-soft-gray relative aspect-[21/9] w-full print:hidden">
            {heroPhoto ? (
              <Image
                src={
                  heroPhoto.fullsizeUrl ||
                  heroPhoto.carouselUrl ||
                  heroPhoto.url
                }
                alt={dogName}
                fill
                sizes="(max-width: 768px) 100vw, 1400px"
                priority
                className="object-cover"
              />
            ) : (
              <Image
                src="/icons/animal-image-placeholder.svg"
                alt=""
                fill
                sizes="(max-width: 768px) 60vw, 400px"
                priority
                className="object-contain object-center p-8 opacity-30"
              />
            )}
            {/* Gradient for name legibility */}
            <div
              className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
              aria-hidden="true"
            />
            {/* Overlay content */}
            <div className="absolute inset-x-0 bottom-0 px-6 py-6 md:px-10 md:py-8">
              <span className="mb-2 inline-block text-[10px] font-semibold tracking-[0.22em] text-white/85 uppercase">
                5-Generation Pedigree
              </span>
              <h1 className="font-display text-3xl font-semibold leading-[1.05] tracking-[-0.01em] text-white md:text-5xl lg:text-6xl">
                {pedigree.target.titles
                  ? `${pedigree.target.titles} ${dogName}`
                  : dogName}
              </h1>
            </div>
          </div>
          {/* Print-only compact hero */}
          <div className="pedigree-print-hero hidden print:flex">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={
                heroPhoto
                  ? heroPhoto.fullsizeUrl ||
                    heroPhoto.carouselUrl ||
                    heroPhoto.url
                  : "/icons/animal-image-placeholder.svg"
              }
              alt=""
              className="pedigree-print-hero__photo"
            />
            <div className="pedigree-print-hero__body">
              <h1 className="pedigree-print-hero__name">
                {pedigree.target.titles
                  ? `${pedigree.target.titles} ${dogName}`
                  : dogName}
              </h1>
              {pedigree.target.registration_number && (
                <div className="pedigree-print-hero__meta">
                  {pedigree.target.registration_number}
                  {pedigree.target.sex
                    ? ` · ${pedigree.target.sex === "M" ? "Male" : "Female"}`
                    : ""}
                  {pedigree.target.sire ? ` · Sire: ${pedigree.target.sire}` : ""}
                  {pedigree.target.dam ? ` · Dam: ${pedigree.target.dam}` : ""}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Compact metadata card */}
        {metaRows.length > 0 && (
          <dl className="bg-warm-white border-hairline mb-8 grid grid-cols-2 gap-x-6 gap-y-3 rounded-lg border px-5 py-4 text-sm md:grid-cols-4 md:px-6 lg:grid-cols-5 print:mb-3 print:grid-cols-5 print:gap-2 print:border-0 print:bg-transparent print:px-0 print:py-1 print:text-xs">
            {metaRows.map((row) => (
              <div key={row.label} className="min-w-0">
                <dt className="text-text-muted text-[10px] font-semibold tracking-[0.15em] uppercase">
                  {row.label}
                </dt>
                <dd className="text-text-primary mt-0.5 truncate text-[15px] font-medium print:text-xs">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {/* The tree itself */}
        <PedigreeTree
          ancestors={pedigree.ancestors as PedigreeNode[]}
          photos={ancestorPhotos}
          commonAncestorNames={commonAncestorNames}
        />
      </main>
    </div>
  );
}
