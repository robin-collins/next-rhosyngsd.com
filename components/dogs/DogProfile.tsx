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
import PedigreeViewerDynamic from "@/components/pedigree/PedigreeViewerDynamic";
import LinebreedingReportDynamic from "@/components/linebreeding/LinebreedingReportDynamic";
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
    <div
      className={`bg-warm-white border-soft-gray rounded-lg border p-6 ${className}`}
    >
      <h2 className="font-display text-text-primary mb-4 text-2xl font-bold">
        {title}
      </h2>
      <div className="prose prose-sm text-text-secondary max-w-none whitespace-pre-line">
        {content}
      </div>
    </div>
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

  return (
    <div className="bg-warm-white min-h-screen">
      {/* Hero Section */}
      <div className="from-soft-gray to-warm-white border-soft-gray border-b bg-gradient-to-b">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2">
            {/* Photo Carousel */}
            <div className="w-full">
              <DogPhotoCarousel
                photos={photos}
                dogName={dog.name}
                className="w-full"
              />
            </div>

            {/* Basic Info */}
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-text-primary mb-2 text-4xl font-bold">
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
              <div className="flex flex-wrap items-center gap-3">
                <SexBadge sex={dog.sex ?? null} />
                {dog.colour && (
                  <span className="bg-warm-white text-text-primary border-soft-gray inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold">
                    {dog.colour}
                  </span>
                )}
              </div>

              {/* Date of Birth */}
              {dog.date_of_birth && (
                <div className="bg-warm-white border-soft-gray rounded-lg border p-4">
                  <span className="text-text-muted text-sm font-semibold">
                    Born:
                  </span>
                  <p className="text-text-primary text-lg font-bold">
                    {formatDate(dog.date_of_birth)}
                  </p>
                </div>
              )}

              {/* Parents */}
              <div className="bg-warm-white border-soft-gray rounded-lg border">
                <div className="divide-soft-gray grid grid-cols-2 divide-x">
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
                <div className="space-y-2 text-sm">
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
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {/* Health Scores and Show Results */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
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

        {/* Critique */}
        <TextSection
          title="Critique"
          content={dog.survey_critique || dog.faults_virtues}
        />

        {/* Breeding Advice */}
        <TextSection title="Breeding Advice" content={dog.breeding_advice} />

        {/* Pedigree Viewer */}
        <div className="bg-warm-white border-soft-gray rounded-lg border p-6">
          <h2 className="font-display text-text-primary mb-6 text-3xl font-bold">
            5-Generation Pedigree
          </h2>
          <PedigreeViewerDynamic slug={slug} />
        </div>

        {/* Linebreeding Analysis */}
        <div className="bg-warm-white border-soft-gray rounded-lg border p-6">
          <h2 className="font-display text-text-primary mb-6 text-3xl font-bold">
            Linebreeding Analysis
          </h2>
          <LinebreedingReportDynamic dogName={dog.name} />
        </div>

        {/* Related Dogs */}
        <RelatedDogs dogSlug={slug} dogName={dog.name} />
      </div>
    </div>
  );
};
