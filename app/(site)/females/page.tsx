import type { Metadata } from "next";

export const dynamic = "force-dynamic";

import { CheckCircle, Heart, Star, Info } from "lucide-react";
import { query } from "@/lib/db";
import { DogSchema } from "@/lib/schemas/dog";
import type { Dog } from "@/lib/schemas/dog";
import { DogCard } from "@/components/dogs/DogCard";
import { DogCardGrid } from "@/components/dogs/DogCardGrid";

/**
 * Breeding Females Page
 *
 * Server-side rendered page showcasing breeding females at Rhosyn German Shepherds.
 * Features breeding program information and a responsive grid of female dogs.
 */

export const metadata: Metadata = {
  title: "Breeding Females | Rhosyn German Shepherds",
  description:
    "Meet our carefully selected breeding females at Rhosyn German Shepherds. Each female is chosen for exceptional health, temperament, and conformation.",
  openGraph: {
    title: "Breeding Females at Rhosyn German Shepherds",
    description:
      "Carefully selected breeding females with champion bloodlines, exceptional health scores, and outstanding temperament.",
  },
};

/**
 * Fetch breeding females from database
 * This runs on the server at build time / request time
 */
async function getBreedingFemales(): Promise<Dog[]> {
  const sql = `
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
    WHERE is_female = TRUE
      AND activated = TRUE
    ORDER BY display_order ASC, name ASC
  `;

  try {
    const results = await query<Dog>(sql);
    // Validate with Zod
    return results.map((row) => DogSchema.parse(row));
  } catch (error) {
    console.error("[Females Page] Error fetching breeding females:", error);
    return [];
  }
}

export default async function FemalesPage() {
  const females = await getBreedingFemales();

  return (
    <div className="min-h-screen pt-32 pb-16">
      <div className="container">
        {/* Hero Section */}
        <div className="mx-auto mb-16 max-w-4xl text-center">
          <h1 className="font-display text-text-primary mb-6 text-5xl font-bold md:text-6xl">
            Breeding Females
          </h1>
          <div className="from-rhosyn-red to-rhosyn-rose mx-auto mb-6 h-1 w-24 bg-gradient-to-r" />
          <p className="text-text-secondary mb-8 text-xl leading-relaxed">
            Our breeding program is built on a foundation of exceptional
            females, carefully selected for their outstanding health,
            temperament, and conformation. Each female represents the finest
            qualities of the German Shepherd breed.
          </p>
        </div>

        {/* Breeding Program Information */}
        <div className="mx-auto mb-16 max-w-5xl">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="bg-warm-white border-soft-gray rounded-lg border p-8 shadow-sm">
              <div className="from-rhosyn-red to-rhosyn-rose mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br">
                <CheckCircle className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-display text-text-primary mb-3 text-xl font-semibold">
                Health Tested
              </h3>
              <p className="text-text-secondary">
                All breeding females undergo comprehensive health screening
                including hip and elbow scores, haemophilia testing, and genetic
                health evaluations.
              </p>
            </div>

            <div className="bg-warm-white border-soft-gray rounded-lg border p-8 shadow-sm">
              <div className="from-rhosyn-red to-rhosyn-rose mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br">
                <Heart className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-display text-text-primary mb-3 text-xl font-semibold">
                Exceptional Temperament
              </h3>
              <p className="text-text-secondary">
                Temperament is paramount in our selection process. Our females
                demonstrate stable, confident, and loyal characteristics
                essential to the German Shepherd breed.
              </p>
            </div>

            <div className="bg-warm-white border-soft-gray rounded-lg border p-8 shadow-sm">
              <div className="from-rhosyn-red to-rhosyn-rose mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br">
                <Star className="h-6 w-6 text-white fill-current" />
              </div>
              <h3 className="font-display text-text-primary mb-3 text-xl font-semibold">
                Champion Bloodlines
              </h3>
              <p className="text-text-secondary">
                Our females come from proven champion bloodlines with
                generations of excellent conformation, working ability, and
                breed type.
              </p>
            </div>
          </div>
        </div>

        {/* Females Grid */}
        {females.length > 0 ? (
          <>
            <div className="mb-8">
              <h2 className="font-display text-text-primary mb-2 text-center text-3xl font-semibold">
                Our Breeding Females
              </h2>
              <p className="text-text-secondary text-center">
                {females.length} exceptional{" "}
                {females.length === 1 ? "female" : "females"} in our breeding
                program
              </p>
            </div>

            <DogCardGrid columns={3}>
              {females.map((dog) => (
                <DogCard key={dog.id} dog={dog} priority={false} />
              ))}
            </DogCardGrid>
          </>
        ) : (
          <div className="mx-auto max-w-2xl py-16 text-center">
            <div className="bg-soft-gray mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full">
              <Info className="text-text-muted h-8 w-8" />
            </div>
            <h2 className="font-display text-text-primary mb-3 text-2xl font-semibold">
              No Breeding Females Currently Listed
            </h2>
            <p className="text-text-secondary">
              Please check back soon or contact us for more information about
              our breeding program.
            </p>
          </div>
        )}

        {/* Contact Information */}
        <div className="from-rhosyn-red to-rhosyn-crimson mx-auto mt-16 max-w-3xl rounded-lg bg-gradient-to-r p-8 text-center">
          <h3 className="font-display mb-4 text-2xl font-semibold text-white">
            Interested in Our Breeding Program?
          </h3>
          <p className="text-rose-tint mb-6 text-lg">
            Contact us to learn more about our breeding females, upcoming
            litters, and how we can help you find your perfect German Shepherd
            companion.
          </p>
          <a
            href="/contact"
            className="text-rhosyn-red hover:bg-warm-white inline-block rounded-md bg-white px-8 py-3 font-semibold shadow-md transition-colors duration-300"
          >
            Get in Touch
          </a>
        </div>
      </div>
    </div>
  );
}
