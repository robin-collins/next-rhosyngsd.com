/**
 * Dog Profile Page
 * Dynamic route for individual dog profiles
 *
 * Features:
 * - SSG with generateStaticParams for all active dogs
 * - Dynamic SEO metadata
 * - Complete dog profile with photos, pedigree, health scores
 * - Links to sire and dam
 * - Related dogs (progeny and siblings)
 * - Linebreeding analysis
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { query } from "@/lib/db";
import { DogSchema, type Dog } from "@/lib/schemas/dog";
import { DogProfile } from "@/components/dogs/DogProfile";
import { getDogPhotos } from "@/lib/dog-photos";

interface DogProfilePageProps {
  params: Promise<{
    slug: string;
  }>;
}

/**
 * Generate static params for all active dogs
 * This enables Static Site Generation (SSG)
 */
export async function generateStaticParams() {
  try {
    const sql = `
      SELECT
        LOWER(
          REGEXP_REPLACE(
            REGEXP_REPLACE(
              REGEXP_REPLACE(name, '[^a-zA-Z0-9\\s]', '', 'g'),
              '\\s+', '-', 'g'
            ),
            '-+', '-', 'g'
          )
        ) AS slug
      FROM dogs
      WHERE activated = TRUE
      ORDER BY name
      LIMIT 1000
    `;

    const rows = await query<{ slug: string }>(sql);

    return rows.map((row) => ({
      slug: row.slug,
    }));
  } catch (error) {
    console.error("[generateStaticParams] Error fetching dogs:", error);
    return [];
  }
}

/**
 * Generate metadata for SEO
 */
export async function generateMetadata({
  params,
}: DogProfilePageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    // Convert slug to dog name
    const dogName = slug.replace(/-/g, " ");

    // Query dog data for metadata
    const sql = `
      SELECT
        id,
        name,
        sex,
        titles,
        registration_number,
        sire,
        dam,
        colour,
        survey_critique,
        breeding_advice
      FROM dogs
      WHERE normalize_dog_name(name) = normalize_dog_name($1)
        AND activated = TRUE
      LIMIT 1
    `;

    const rows = await query<Dog>(sql, [dogName]);

    if (rows.length === 0) {
      return {
        title: "Dog Not Found",
        description: "The requested dog profile could not be found.",
      };
    }

    const dog = rows[0];
    if (!dog) {
      return {
        title: "Dog Not Found",
        description: "The requested dog profile could not be found.",
      };
    }

    const fullName = dog.titles ? `${dog.titles} ${dog.name}` : dog.name;

    // Generate description
    let description = `View the complete profile for ${fullName}`;
    if (dog.registration_number) {
      description += ` (${dog.registration_number})`;
    }
    description +=
      " - including pedigree, health scores, photos, and linebreeding analysis.";

    // Keywords
    const keywords = [
      "German Shepherd",
      dog.name,
      "pedigree",
      "linebreeding",
      "Rhosyn",
    ];
    if (dog.sire) keywords.push(dog.sire);
    if (dog.dam) keywords.push(dog.dam);

    return {
      title: fullName,
      description,
      keywords: keywords.join(", "),
      openGraph: {
        title: fullName,
        description,
        type: "profile",
        url: `https://rhosyngsd.com/dogs/${slug}`,
      },
      twitter: {
        card: "summary_large_image",
        title: fullName,
        description,
      },
    };
  } catch (error) {
    console.error("[generateMetadata] Error fetching dog:", error);
    return {
      title: "Dog Profile",
      description: "View dog profile with pedigree and health information.",
    };
  }
}

/**
 * Dog Profile Page Component
 */
export default async function DogProfilePage({ params }: DogProfilePageProps) {
  const { slug } = await params;

  // Convert slug to dog name
  const dogName = slug.replace(/-/g, " ");

  // Query dog data
  const dogQuery = `
    SELECT
      id,
      name,
      sex,
      date_of_birth,
      registration_number,
      sire,
      dam,
      titles,
      obedience,
      grade,
      classification,
      certifications,
      hip_score,
      elbow_score,
      hneg,
      colour,
      height,
      eye_colour,
      owner,
      breeder,
      imported,
      microchip_tattoo,
      survey_critique,
      surveyor,
      faults_virtues,
      breeding_advice,
      linebreeding,
      show_results,
      is_stud_dog,
      is_female,
      is_upcoming,
      display_order,
      activated,
      created_at,
      updated_at
    FROM dogs
    WHERE normalize_dog_name(name) = normalize_dog_name($1)
      AND activated = TRUE
    LIMIT 1
  `;

  let dogRows;
  try {
    dogRows = await query<Dog>(dogQuery, [dogName]);
  } catch (error) {
    console.error("[DogProfilePage] Error fetching dog:", error);
    notFound();
  }

  if (dogRows.length === 0) {
    notFound();
  }

  const dog = DogSchema.parse(dogRows[0]);

  // Ensure dog has an id (should always be present from DB query)
  if (!dog.id) {
    console.error("[DogProfilePage] Dog missing id:", dog.name);
    notFound();
  }

  // Fetch photos from PayloadCMS
  const photos = await getDogPhotos(dog.name);

  // Generate slugs for sire and dam links
  const slugify = (name: string | null | undefined): string | null => {
    if (!name) return null;
    return name
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^\w\-]+/g, "")
      .replace(/\-\-+/g, "-")
      .replace(/^-+/, "")
      .replace(/-+$/, "");
  };

  const sireLink = slugify(dog.sire);
  const damLink = slugify(dog.dam);

  return (
    <DogProfile
      dog={dog}
      photos={photos}
      sireLink={sireLink}
      damLink={damLink}
      slug={slug}
    />
  );
}
