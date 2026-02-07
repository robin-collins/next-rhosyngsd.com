/**
 * DogCard Component
 * Main card component for displaying dog information in lists/grids
 *
 * Features:
 * - Dog photo with fallback
 * - Name with gold shimmer for champions
 * - Sex badge (blue M, pink F)
 * - Featured tags (Stud, For Sale, Upcoming)
 * - Registration number
 * - Click to navigate to dog page
 * - Hover effect with shadow elevation
 */

import React from "react";
import Link from "next/link";
import { Dog } from "@/lib/schemas/dog";
import { DogPhoto } from "./DogPhoto";
import { FeaturedBadge, BadgeVariant } from "./FeaturedBadge";
import { ExcellenceBadge } from "./ExcellenceBadge";

interface DogCardProps {
  dog: Dog;
  photoUrl?: string | null;
  photoUrls?: string[];
  priority?: boolean;
  className?: string;
}

/**
 * Checks if dog name contains championship titles
 */
const hasChampionTitle = (name: string): boolean => {
  const championTitles = /\b(CH|Champion|VA|V\d+|SG\d+|Sieger|Siegerin)\b/i;
  return championTitles.test(name);
};

/**
 * Generate slug from dog name for URL
 */
const generateSlug = (name: string): string => {
  return name
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
};

/**
 * Get featured badges for dog
 */
const getFeaturedBadges = (dog: Dog): BadgeVariant[] => {
  const badges: BadgeVariant[] = [];

  if (dog.is_stud_dog) badges.push("stud");
  if (dog.is_female) badges.push("female");
  if (dog.is_upcoming) badges.push("upcoming");

  return badges;
};

export const DogCard: React.FC<DogCardProps> = ({
  dog,
  photoUrl,
  photoUrls,
  priority = false,
  className = "",
}) => {
  const slug = generateSlug(dog.name);
  const isChampion = hasChampionTitle(dog.name);
  const featuredBadges = getFeaturedBadges(dog);

  return (
    <Link
      href={`/dogs/${slug}`}
      className={`group bg-warm-white border-soft-gray ease-smooth block overflow-hidden rounded-lg border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${className} `}
    >
      {/* Photo */}
      <div className="relative">
        <DogPhoto src={photoUrl} srcs={photoUrls} alt={dog.name} priority={priority} />

        {/* Featured Badges Overlay */}
        {(featuredBadges.length > 0 || dog.grade) && (
          <div className="absolute top-3 left-3 flex flex-wrap gap-2">
            {/* Excellence Badge */}
            {dog.grade && (
              <ExcellenceBadge
                grade={dog.grade}
                variant="overlay"
                className="shadow-md"
              />
            )}
            {/* Featured Badges */}
            {featuredBadges.map((variant) => (
              <FeaturedBadge
                key={variant}
                variant={variant}
                className="shadow-md"
              />
            ))}
          </div>
        )}

        {/* Sex Badge */}
        {dog.sex && (
          <div className="absolute top-3 right-3">
            <span
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold shadow-md ${
                dog.sex === "M"
                  ? "border-blue-300 bg-blue-100 text-blue-700"
                  : "border-pink-300 bg-pink-100 text-pink-700"
              } `}
            >
              {dog.sex}
            </span>
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="p-5">
        {/* Dog Name */}
        <h3
          className={`font-display mb-2 text-xl font-semibold transition-colors duration-300 ${
            isChampion
              ? "gold-shimmer"
              : "text-text-primary group-hover:text-rhosyn-red"
          } `}
        >
          {dog.name}
        </h3>

        {/* Registration Number */}
        {dog.registration_number && (
          <p className="text-text-muted font-mono text-sm">
            {dog.registration_number}
          </p>
        )}

        {/* Additional Info */}
        <div className="text-text-secondary mt-3 flex flex-wrap gap-2 text-xs">
          {dog.date_of_birth && (
            <span className="flex items-center gap-1">
              <svg
                className="h-3.5 w-3.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              {new Date(dog.date_of_birth).getFullYear()}
            </span>
          )}

          {dog.titles && (
            <span className="flex items-center gap-1">
              <svg
                className="h-3.5 w-3.5"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
              </svg>
              {dog.titles.substring(0, 20)}
              {dog.titles.length > 20 && "..."}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};
