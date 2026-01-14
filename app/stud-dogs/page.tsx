import { Metadata } from 'next';
import { query } from '@/lib/db';
import { DogSchema } from '@/lib/schemas/dog';
import type { Dog } from '@/lib/schemas/dog';
import { DogCard } from '@/components/dogs/DogCard';
import { DogCardGrid } from '@/components/dogs/DogCardGrid';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Stud Dogs',
  description:
    'Available stud dogs at Rhosyn German Shepherds. Champion bloodlines with comprehensive health testing and pedigree information.',
  openGraph: {
    title: 'Stud Dogs | Rhosyn German Shepherds',
    description:
      'Available stud dogs at Rhosyn German Shepherds. Champion bloodlines with comprehensive health testing.',
  },
};

/**
 * Fetch stud dogs from database using the stud_dogs view
 */
async function getStudDogs(): Promise<Dog[]> {
  try {
    const sql = `
      SELECT
        d.id,
        d.name,
        d.sex,
        d.date_of_birth,
        d.registration_number,
        d.sire,
        d.dam,
        d.titles,
        d.obedience,
        d.grade,
        d.classification,
        d.certifications,
        d.hip_score,
        d.elbow_score,
        d.hneg,
        d.colour,
        d.height,
        d.eye_colour,
        d.owner,
        d.breeder,
        d.imported,
        d.microchip_tattoo,
        d.survey_critique,
        d.surveyor,
        d.faults_virtues,
        d.breeding_advice,
        d.linebreeding,
        d.show_results,
        d.is_stud_dog,
        d.is_female,
        d.is_upcoming,
        d.display_order,
        d.activated,
        d.created_at,
        d.updated_at
      FROM dogs d
      WHERE d.activated = TRUE
        AND d.is_stud_dog = TRUE
      ORDER BY d.display_order, d.name
    `;

    const dogs = await query<Dog>(sql);
    return dogs.map((dog) => DogSchema.parse(dog));
  } catch (error) {
    console.error('[Stud Dogs Page] Error fetching stud dogs:', error);
    return [];
  }
}

/**
 * Stud Dogs Page
 *
 * Server-side rendered page showcasing available stud dogs.
 */
export default async function StudDogsPage() {
  const studDogs = await getStudDogs();

  return (
    <div className="min-h-screen bg-warm-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-gsd-black via-gsd-charcoal to-gsd-black text-warm-white">
        <div className="max-w-container mx-auto px-6 py-16 md:py-24">
          <div className="max-w-3xl">
            <h1 className="font-display text-h1 mb-6">
              <span className="gold-shimmer">Stud Dogs</span>
            </h1>
            <p className="text-lg md:text-xl text-text-on-dark leading-relaxed mb-8">
              Our carefully selected stud dogs represent the finest in German
              Shepherd breeding. Each dog has been health tested, titled, and
              evaluated for temperament, structure, and working ability.
            </p>
            <p className="text-base md:text-lg text-text-light">
              All stud dogs have comprehensive health clearances including hip
              and elbow certifications. Frozen semen available for select dogs.
            </p>
          </div>
        </div>
      </section>

      {/* Stud Dogs Grid */}
      <section className="max-w-container mx-auto px-6 py-12 md:py-16">
        {studDogs.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-xl text-text-secondary mb-4">
              No stud dogs currently available.
            </p>
            <p className="text-text-muted">
              Please check back later or contact us for more information.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <p className="text-text-secondary">
                Showing {studDogs.length} stud{' '}
                {studDogs.length === 1 ? 'dog' : 'dogs'}
              </p>
            </div>

            <DogCardGrid columns={3}>
              {studDogs.map((dog) => (
                <DogCard key={dog.id} dog={dog} photoUrl={null} />
              ))}
            </DogCardGrid>
          </>
        )}
      </section>

      {/* Contact CTA Section */}
      <section className="bg-soft-gray">
        <div className="max-w-container mx-auto px-6 py-16 md:py-20">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-display text-h3 mb-6 text-text-primary">
              Interested in Breeding?
            </h2>
            <p className="text-lg text-text-secondary mb-8 leading-relaxed">
              Contact us to discuss stud services, health clearances, pedigree
              analysis, and breeding recommendations. We work closely with
              breeders to ensure the best possible matches.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/contact"
                className="
                  inline-flex items-center justify-center
                  px-8 py-4
                  bg-rhosyn-red text-warm-white
                  font-semibold rounded-lg
                  hover:bg-rhosyn-crimson
                  transition-colors duration-300
                  shadow-md hover:shadow-lg
                "
              >
                Contact Us
              </Link>
              <Link
                href="/search"
                className="
                  inline-flex items-center justify-center
                  px-8 py-4
                  bg-warm-white text-text-primary
                  font-semibold rounded-lg
                  border-2 border-text-secondary
                  hover:border-text-primary hover:bg-soft-gray
                  transition-all duration-300
                  shadow-sm hover:shadow-md
                "
              >
                Search Database
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
