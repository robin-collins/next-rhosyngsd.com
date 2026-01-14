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
import { DogPhoto } from "./DogPhoto";
import { HealthScores } from "./HealthScores";
import { ShowResults } from "./ShowResults";
import { RelatedDogs } from "./RelatedDogs";
import PedigreeViewerDynamic from "@/components/pedigree/PedigreeViewerDynamic";
import LinebreedingReportDynamic from "@/components/linebreeding/LinebreedingReportDynamic";

interface DogProfileProps {
  dog: Dog;
  photos: Array<{
    id: number;
    payload_media_id: number;
    description: string | null;
  }>;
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
      className={`
        inline-flex items-center px-3 py-1 rounded-full
        text-sm font-semibold border
        ${colorClass}
      `}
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
      <span className="text-xs font-semibold text-text-muted uppercase tracking-wide">
        {label}
      </span>
      <span className="text-base font-bold text-rhosyn-red hover:text-rhosyn-crimson transition-colors">
        {name}
      </span>
    </div>
  );

  if (slug) {
    return (
      <Link href={`/dogs/${slug}`} className="block hover:bg-soft-gray p-3 rounded-lg transition-colors">
        {content}
      </Link>
    );
  }

  return (
    <div className="p-3">
      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold text-text-muted uppercase tracking-wide">
          {label}
        </span>
        <span className="text-base font-bold text-text-primary">{name}</span>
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
    <div className={`bg-warm-white border border-soft-gray rounded-lg p-6 ${className}`}>
      <h2 className="font-display text-2xl font-bold text-text-primary mb-4">
        {title}
      </h2>
      <div className="prose prose-sm max-w-none text-text-secondary whitespace-pre-line">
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

  // Get primary photo for display
  const primaryPhoto = photos.length > 0 ? photos[0] : null;
  const photoUrl = primaryPhoto
    ? `/api/media/${primaryPhoto.payload_media_id}`
    : null;

  return (
    <div className="min-h-screen bg-warm-white">
      {/* Hero Section */}
      <div className="bg-gradient-to-b from-soft-gray to-warm-white border-b border-soft-gray">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* Photo */}
            <div className="w-full">
              <DogPhoto
                src={photoUrl}
                alt={`Photo of ${dog.name}`}
                className="rounded-lg shadow-lg"
                priority
              />
              {photos.length > 1 && (
                <p className="text-sm text-text-muted text-center mt-2">
                  {photos.length} photos available
                </p>
              )}
            </div>

            {/* Basic Info */}
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-4xl font-bold text-text-primary mb-2">
                  {fullName}
                </h1>
                {dog.registration_number && (
                  <p className="text-lg text-text-secondary">
                    Registration: <span className="font-mono font-semibold">{dog.registration_number}</span>
                  </p>
                )}
              </div>

              {/* Badges and Info */}
              <div className="flex flex-wrap items-center gap-3">
                <SexBadge sex={dog.sex ?? null} />
                {dog.colour && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-warm-white text-text-primary border border-soft-gray">
                    {dog.colour}
                  </span>
                )}
              </div>

              {/* Date of Birth */}
              {dog.date_of_birth && (
                <div className="bg-warm-white border border-soft-gray rounded-lg p-4">
                  <span className="text-sm font-semibold text-text-muted">Born:</span>
                  <p className="text-lg font-bold text-text-primary">
                    {formatDate(dog.date_of_birth)}
                  </p>
                </div>
              )}

              {/* Parents */}
              <div className="bg-warm-white border border-soft-gray rounded-lg">
                <div className="grid grid-cols-2 divide-x divide-soft-gray">
                  <ParentLink name={dog.sire} slug={sireLink} label="Sire" />
                  <ParentLink name={dog.dam} slug={damLink} label="Dam" />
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
                      <span className="font-semibold">Breeder:</span> {dog.breeder}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Health Scores and Show Results */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
        <div className="bg-warm-white border border-soft-gray rounded-lg p-6">
          <h2 className="font-display text-3xl font-bold text-text-primary mb-6">
            5-Generation Pedigree
          </h2>
          <PedigreeViewerDynamic slug={slug} />
        </div>

        {/* Linebreeding Analysis */}
        <div className="bg-warm-white border border-soft-gray rounded-lg p-6">
          <h2 className="font-display text-3xl font-bold text-text-primary mb-6">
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
