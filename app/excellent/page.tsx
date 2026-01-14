import { Metadata } from 'next';
import { query } from '@/lib/db';
import { DogSchema } from '@/lib/schemas/dog';
import type { Dog } from '@/lib/schemas/dog';
import { DogCard } from '@/components/dogs/DogCard';
import { DogCardGrid } from '@/components/dogs/DogCardGrid';
import { ExcellenceBadge } from '@/components/dogs/ExcellenceBadge';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Excellent Graded German Shepherds - Rhosyn',
  description:
    'Rhosyn German Shepherds with Excellent (Ex) breed survey grades. Champion bloodlines representing the finest in breed quality and conformation.',
  openGraph: {
    title: 'Excellent Graded German Shepherds | Rhosyn',
    description:
      'Rhosyn German Shepherds with Excellent breed survey grades. Champion bloodlines and superior conformation.',
  },
};

/**
 * Fetch excellent graded dogs from database using the excellent_dogs view
 */
async function getExcellentDogs(): Promise<Dog[]> {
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
        AND d.grade = 'Ex'
        AND d.name LIKE 'Rhosyn%'
      ORDER BY d.name
    `;

    const dogs = await query<Dog>(sql);
    return dogs.map((dog) => DogSchema.parse(dog));
  } catch (error) {
    console.error('[Excellent Dogs Page] Error fetching excellent dogs:', error);
    return [];
  }
}

/**
 * Excellent Dogs Page
 *
 * Server-side rendered page showcasing Rhosyn German Shepherds
 * that have achieved Excellent (Ex) grade in breed surveys.
 */
export default async function ExcellentDogsPage() {
  const excellentDogs = await getExcellentDogs();

  return (
    <div className="min-h-screen bg-warm-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-gold-dark via-gold to-gold-light text-gsd-black">
        <div className="max-w-container mx-auto px-6 py-16 md:py-24">
          <div className="max-w-3xl">
            {/* Excellence Badge */}
            <div className="mb-6">
              <ExcellenceBadge grade="Ex" variant="inline" className="text-sm" />
            </div>

            <h1 className="font-display text-h1 mb-6">
              <span className="text-gsd-black drop-shadow-md">
                Excellent Graded Dogs
              </span>
            </h1>

            <p className="text-lg md:text-xl text-gsd-charcoal leading-relaxed mb-8">
              The Excellent (Ex) grade represents the pinnacle of breed quality
              in German Shepherd conformation. These Rhosyn dogs have achieved
              the highest possible rating in official breed surveys, demonstrating
              exceptional structure, temperament, and type.
            </p>

            <p className="text-base md:text-lg text-gsd-charcoal/90">
              Breed surveys are comprehensive evaluations conducted by qualified
              judges, assessing conformation to breed standards, movement,
              temperament, and overall quality. An Excellent grade signifies a
              dog that exemplifies the ideal German Shepherd.
            </p>
          </div>
        </div>
      </section>

      {/* Understanding Grades Section */}
      <section className="bg-soft-gray border-y border-text-light/20">
        <div className="max-w-container mx-auto px-6 py-12 md:py-16">
          <div className="max-w-3xl">
            <h2 className="font-display text-h3 mb-6 text-text-primary">
              Understanding Breed Survey Grades
            </h2>

            <div className="space-y-4 text-text-secondary">
              <div className="bg-warm-white p-5 rounded-lg border border-gold/30 shadow-sm">
                <div className="flex items-center gap-3 mb-2">
                  <ExcellenceBadge grade="Ex" variant="inline" />
                  <h3 className="font-semibold text-text-primary">
                    Excellent (Vorzüglich)
                  </h3>
                </div>
                <p className="text-sm">
                  The highest grade awarded to dogs that best represent the breed
                  standard with minimal faults. Reserved for exceptional specimens
                  demonstrating superior type, structure, and movement.
                </p>
              </div>

              <div className="bg-warm-white p-5 rounded-lg border border-text-light/20 shadow-sm">
                <div className="flex items-center gap-3 mb-2">
                  <ExcellenceBadge grade="VG" variant="inline" />
                  <h3 className="font-semibold text-text-primary">
                    Very Good (Sehr Gut)
                  </h3>
                </div>
                <p className="text-sm">
                  Awarded to dogs of high quality with correct type and very few faults.
                  Represents excellent examples of the breed.
                </p>
              </div>

              <div className="bg-warm-white p-5 rounded-lg border border-text-light/20 shadow-sm">
                <h3 className="font-semibold text-text-primary mb-2">
                  Good (Gut) & Satisfactory (Genügend)
                </h3>
                <p className="text-sm">
                  Lower grades indicating acceptable quality but with noticeable
                  faults or deviations from the breed standard.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Excellent Dogs Grid */}
      <section className="max-w-container mx-auto px-6 py-12 md:py-16">
        {excellentDogs.length === 0 ? (
          <div className="text-center py-16">
            <div className="mb-4">
              <ExcellenceBadge grade="Ex" variant="inline" className="text-base" />
            </div>
            <p className="text-xl text-text-secondary mb-4">
              No excellent graded dogs currently listed.
            </p>
            <p className="text-text-muted">
              Please check back later or browse our other featured dogs.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <h2 className="font-display text-h3 mb-4 text-text-primary">
                Rhosyn Excellent Dogs
              </h2>
              <p className="text-text-secondary">
                Showing {excellentDogs.length} excellent graded{' '}
                {excellentDogs.length === 1 ? 'dog' : 'dogs'} from Rhosyn kennels
              </p>
            </div>

            <DogCardGrid columns={3}>
              {excellentDogs.map((dog) => (
                <DogCard key={dog.id} dog={dog} photoUrl={null} />
              ))}
            </DogCardGrid>
          </>
        )}
      </section>

      {/* Quality Commitment Section */}
      <section className="bg-gradient-to-br from-gsd-black via-gsd-charcoal to-gsd-black text-warm-white">
        <div className="max-w-container mx-auto px-6 py-16 md:py-20">
          <div className="max-w-2xl mx-auto text-center">
            <div className="mb-6 flex justify-center">
              <ExcellenceBadge grade="Ex" variant="inline" className="text-base" />
            </div>

            <h2 className="font-display text-h3 mb-6">
              Our Commitment to Excellence
            </h2>

            <p className="text-lg text-text-on-dark mb-8 leading-relaxed">
              At Rhosyn, we are dedicated to breeding German Shepherds that
              exemplify the highest standards of the breed. Each Excellent grade
              represents years of careful breeding decisions, health testing,
              and commitment to breed improvement.
            </p>

            <p className="text-base text-text-light mb-10">
              These achievements reflect our passion for preserving and advancing
              the German Shepherd breed while maintaining sound temperament,
              working ability, and structural excellence.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/stud-dogs"
                className="
                  inline-flex items-center justify-center
                  px-8 py-4
                  bg-gradient-to-r from-gold to-gold-light
                  text-gsd-black
                  font-semibold rounded-lg
                  hover:from-gold-light hover:to-gold
                  transition-all duration-300
                  shadow-md hover:shadow-gold
                "
              >
                View Stud Dogs
              </Link>
              <Link
                href="/search"
                className="
                  inline-flex items-center justify-center
                  px-8 py-4
                  bg-warm-white text-text-primary
                  font-semibold rounded-lg
                  border-2 border-warm-white
                  hover:bg-transparent hover:text-warm-white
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
