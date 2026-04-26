/**
 * DogProfile Component
 * Main component for displaying a complete dog profile
 *
 * Features:
 * - Dog name with titles
 * - Registration number
 * - Photo slideshow
 * - Health scores
 * - Show results
 * - Critique and breeding advice
 * - Links to sire and dam
 * - Pedigree viewer integration
 * - Linebreeding analysis
 * - Related dogs (progeny and siblings)
 */

"use client";

import React from "react";
import Link from "next/link";
import { type Dog } from "@/lib/schemas/dog";
import { DogPhotoCarousel } from "./DogPhotoCarousel";
import { HealthScores } from "./HealthScores";
import { ShowResults } from "./ShowResults";
import { RelatedDogs } from "./RelatedDogs";
import LinebreedingReportDynamic from "@/components/linebreeding/LinebreedingReportDynamic";
import { ArrowRight, Download } from "lucide-react";
import type { DogPhotoData } from "@/lib/dog-photos";

interface DogProfileProps {
  dog: Dog;
  photos: DogPhotoData[];
  sireLink: string | null;
  damLink: string | null;
  slug: string;
}

/**
 * Format date for display
 */
function formatDate(date: Date | null | undefined): string {
  if (!date) return "Unknown";
  const d = new Date(date);
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/**
 * Sex badge component
 */
const SexBadge: React.FC<{ sex: "M" | "F" | null }> = ({ sex }) => {
  if (!sex) return null;

  const isMale = sex === "M";
  const label = isMale ? "Male" : "Female";
  const colorClass = isMale
    ? "bg-blue-100 text-blue-800 border-blue-300"
    : "bg-pink-100 text-pink-800 border-pink-300";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold ${colorClass} `}
    >
      {label}
    </span>
  );
};

/**
 * Parent link component
 */
const ParentLink: React.FC<{
  name: string | null;
  slug: string | null;
  label: "Sire" | "Dam";
}> = ({ name, slug, label }) => {
  if (!name) return null;

  const content = (
    <div className="flex flex-col gap-1">
      <span className="text-text-muted text-xs font-semibold tracking-wide uppercase">
        {label}
      </span>
      <span className="text-rhosyn-red hover:text-rhosyn-crimson text-base font-bold transition-colors">
        {name}
      </span>
    </div>
  );

  if (slug) {
    return (
      <Link
        href={`/dogs/${slug}`}
        className="hover:bg-soft-gray block rounded-lg p-3 transition-colors"
      >
        {content}
      </Link>
    );
  }

  return (
    <div className="p-3">
      <div className="flex flex-col gap-1">
        <span className="text-text-muted text-xs font-semibold tracking-wide uppercase">
          {label}
        </span>
        <span className="text-text-primary text-base font-bold">{name}</span>
      </div>
    </div>
  );
};

/**
 * Text section component
 */
const TextSection: React.FC<{
  title: string;
  content: string | null | undefined;
  className?: string;
}> = ({ title, content, className = "" }) => {
  if (!content || content.trim() === "") return null;

  return (
    <section
      className={`bg-warm-white border-hairline rounded-md border p-lg md:p-xl ${className}`}
    >
      <span className="section-label mb-md">{title}</span>
      <h2 className="font-display text-text-primary text-h3 mb-lg font-semibold">
        {title}
      </h2>
      <div className="prose prose-sm text-text-secondary max-w-none whitespace-pre-line">
        {content}
      </div>
    </section>
  );
};

export const DogProfile: React.FC<DogProfileProps> = ({
  dog,
  photos,
  sireLink,
  damLink,
  slug,
}) => {
  // Construct full name with titles
  const fullName = dog.titles ? `${dog.titles} ${dog.name}` : dog.name;

  // Build the editorial eyebrow from sex + classification
  const eyebrowParts: string[] = [];
  if (dog.sex === "M") eyebrowParts.push("Stud Dog");
  else if (dog.sex === "F") eyebrowParts.push("Dam");
  if (dog.classification) eyebrowParts.push(dog.classification);
  else eyebrowParts.push("Rhosyn Pedigree");
  const eyebrow = eyebrowParts.join(" · ");

  return (
    <div className="bg-cream-light min-h-screen">
      {/* Hero Section — top padding clears the fixed LandingHeader (~98px) */}
      <section className="bg-cream-light border-hairline border-b pt-[120px] pb-2xl md:pt-[140px] md:pb-3xl">
        <div className="container mx-auto max-w-container px-lg">
          <div className="grid grid-cols-1 items-start gap-2xl lg:grid-cols-2">
            {/* Photo Carousel */}
            <div className="w-full">
              <DogPhotoCarousel
                photos={photos}
                dogName={dog.name}
                className="w-full"
              />
            </div>

            {/* Basic Info */}
            <div className="space-y-lg">
              <div>
                <span className="section-label mb-md">{eyebrow}</span>
                <h1 className="font-display text-text-primary text-h1 mb-sm font-semibold leading-[1.2] tracking-[-0.02em]">
                  {fullName}
                </h1>
                {dog.registration_number && (
                  <p className="text-text-secondary text-lg">
                    Registration:{" "}
                    <span className="font-mono font-semibold">
                      {dog.registration_number}
                    </span>
                  </p>
                )}
              </div>

              {/* Badges and Info */}
              <div className="gap-sm flex flex-wrap items-center">
                <SexBadge sex={dog.sex ?? null} />
                {dog.colour && (
                  <span className="bg-warm-white text-text-primary border-hairline inline-flex items-center rounded-pill border px-3 py-1 text-sm font-semibold">
                    {dog.colour}
                  </span>
                )}
              </div>

              {/* Date of Birth */}
              {dog.date_of_birth && (
                <div className="bg-warm-white border-hairline rounded-md border p-4">
                  <span className="text-text-muted text-xs font-semibold tracking-[0.15em] uppercase">
                    Born
                  </span>
                  <p className="text-text-primary mt-1 text-lg font-bold">
                    {formatDate(dog.date_of_birth)}
                  </p>
                </div>
              )}

              {/* Parents */}
              <div className="bg-warm-white border-hairline rounded-md border">
                <div className="grid grid-cols-2 divide-x divide-[var(--hairline)]">
                  <ParentLink
                    name={dog.sire ?? null}
                    slug={sireLink}
                    label="Sire"
                  />
                  <ParentLink
                    name={dog.dam ?? null}
                    slug={damLink}
                    label="Dam"
                  />
                </div>
              </div>

              {/* Owner and Breeder */}
              {(dog.owner || dog.breeder) && (
                <div className="space-y-1 text-sm">
                  {dog.owner && (
                    <p className="text-text-secondary">
                      <span className="font-semibold">Owner:</span> {dog.owner}
                    </p>
                  )}
                  {dog.breeder && (
                    <p className="text-text-secondary">
                      <span className="font-semibold">Breeder:</span>{" "}
                      {dog.breeder}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="container mx-auto max-w-container px-lg py-3xl space-y-3xl">
        {/* Health Scores and Show Results */}
        <section>
          <span className="section-label mb-md">Records &amp; Health</span>
          <div className="mt-md gap-lg grid grid-cols-1 lg:grid-cols-2">
            <HealthScores
              hipScore={dog.hip_score}
              elbowScore={dog.elbow_score}
              hneg={dog.hneg}
            />
            <ShowResults
              titles={dog.titles}
              grade={dog.grade}
              classification={dog.classification}
              obedience={dog.obedience}
              certifications={dog.certifications}
              showResults={dog.show_results}
            />
          </div>
        </section>

        {/* Critique */}
        <TextSection
          title="Critique"
          content={dog.survey_critique || dog.faults_virtues}
        />

        {/* Breeding Advice */}
        <TextSection title="Breeding Advice" content={dog.breeding_advice} />

        {/* Pedigree link */}
        <section className="bg-warm-white border-hairline rounded-md border p-lg md:p-xl">
          <span className="section-label mb-md">Lineage</span>
          <div className="gap-lg flex flex-col items-start justify-between md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-text-primary text-h2 mb-sm font-semibold">
                5-Generation Pedigree
              </h2>
              <p className="text-text-secondary text-sm md:text-base">
                Full ancestry with photos, printable layout, and downloadable
                PDF.
              </p>
            </div>
            <div className="gap-sm flex flex-col items-stretch md:items-end">
              <Link
                href={`/pedigree/${slug}`}
                className="bg-rhosyn-red hover:bg-rhosyn-crimson gap-sm inline-flex items-center justify-center rounded-md px-5 py-3 text-sm font-semibold text-white transition-colors"
              >
                View pedigree <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={`/api/pedigree/${slug}/pdf`}
                target="_blank"
                className="border-hairline text-text-secondary hover:border-rhosyn-red hover:text-rhosyn-red gap-sm inline-flex items-center justify-center rounded-md border bg-white px-5 py-2.5 text-sm font-semibold transition-colors"
              >
                <Download className="h-4 w-4" /> Download PDF
              </Link>
            </div>
          </div>
        </section>

        {/* Line Breeding */}
        <section className="bg-warm-white border-hairline rounded-md border p-lg md:p-xl">
          <span className="section-label mb-md">Line Breeding</span>
          <LinebreedingReportDynamic dogName={dog.name} />
        </section>

        {/* Related Dogs */}
        <section>
          <span className="section-label mb-md">Bloodline</span>
          <RelatedDogs dogSlug={slug} dogName={dog.name} />
        </section>
      </div>
    </div>
  );
};
