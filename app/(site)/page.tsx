import type { Metadata } from "next";
import Script from "next/script";
import Link from "next/link";
import {
  HeroSection,
  HeritageSection,
  AchievementsSection,
  PuppiesSection,
  HealthSection,
  TestimonialsSection,
  ContactSection,
} from "@/components/landing";
import { DogCardGrid } from "@/components/dogs/DogCardGrid";
import { DogCard } from "@/components/dogs/DogCard";
import type { Dog } from "@/lib/schemas/dog";

// Force dynamic rendering - fetches from API routes don't work during static build
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Rhosyn German Shepherds - German Shepherd Breeders Australia",
  description:
    "Premier German Shepherd breeders in Australia since 1973. Explore champion bloodlines, comprehensive pedigree database with 53,000+ records, and exceptional breeding program.",
  keywords: [
    "German Shepherd breeders Australia",
    "GSD puppies",
    "champion German Shepherds",
    "German Shepherd stud dogs",
    "pedigree database",
    "Rhosyn kennels",
  ],
  openGraph: {
    title: "Rhosyn German Shepherds - German Shepherd Breeders Australia",
    description:
      "Premier German Shepherd breeders in Australia since 1973. Champion bloodlines and exceptional breeding program.",
  },
};

// Fetch featured dogs
async function getFeaturedDogs() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const response = await fetch(`${baseUrl}/api/featured-dogs?limit=3`, {
      next: { revalidate: 3600 }, // Revalidate every hour
    });

    if (!response.ok) {
      console.error("Failed to fetch featured dogs:", response.statusText);
      return { studDogs: [], females: [] };
    }

    const data = await response.json();
    return { studDogs: data.studDogs || [], females: data.females || [] };
  } catch (error) {
    console.error("Error fetching featured dogs:", error);
    return { studDogs: [], females: [] };
  }
}

export default async function Home() {
  const { studDogs, females } = await getFeaturedDogs();

  // Organization structured data
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Rhosyn German Shepherds",
    url: "https://rhosyngsd.com",
    logo: "https://rhosyngsd.com/logo.png",
    description:
      "Professional German Shepherd breeding with over 50 years of experience. Comprehensive pedigree database with 53,000+ records spanning 5+ generations.",
    foundingDate: "1973",
    address: {
      "@type": "PostalAddress",
      addressCountry: "Australia",
    },
    sameAs: [],
  };

  return (
    <>
      {/* JSON-LD Structured Data */}
      <Script
        id="organization-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />

      {/* Hero Section */}
      <HeroSection />

      {/* Our Story / Heritage - #heritage */}
      <HeritageSection />

      {/* Achievements - #achievements */}
      <AchievementsSection />

      {/* Featured Stud Dogs Section - #stud-dogs */}
      <section className="py-2xl bg-warm-white" id="stud-dogs">
        <div className="px-lg container mx-auto">
          <div className="mb-xl text-center">
            <span className="section-label justify-center">Our Studs</span>
            <h2 className="font-display text-text-primary mb-md">
              Featured Stud Dogs
            </h2>
            <p className="text-text-secondary mx-auto max-w-[700px]">
              Outstanding males available for stud service, selected for their
              exceptional conformation, temperament, and champion bloodlines.
            </p>
          </div>

          {studDogs.length > 0 ? (
            <DogCardGrid columns={3}>
              {studDogs.map((dog: Dog) => (
                <DogCard key={dog.id} dog={dog} priority={true} />
              ))}
            </DogCardGrid>
          ) : (
            <p className="text-text-muted text-center">
              Featured stud dogs coming soon.
            </p>
          )}

          <div className="mt-xl text-center">
            <Link href="/stud-dogs" className="btn btn-primary">
              View All Stud Dogs
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Breeding Females Section - #females */}
      <section className="py-2xl bg-cream" id="females">
        <div className="px-lg container mx-auto">
          <div className="mb-xl text-center">
            <span className="section-label justify-center">Our Females</span>
            <h2 className="font-display text-text-primary mb-md">
              Featured Breeding Females
            </h2>
            <p className="text-text-secondary mx-auto max-w-[700px]">
              Exceptional females from our breeding program, carefully selected
              for their outstanding qualities and pedigrees.
            </p>
          </div>

          {females.length > 0 ? (
            <DogCardGrid columns={3}>
              {females.map((dog: Dog) => (
                <DogCard key={dog.id} dog={dog} />
              ))}
            </DogCardGrid>
          ) : (
            <p className="text-text-muted text-center">
              Featured breeding females coming soon.
            </p>
          )}

          <div className="mt-xl text-center">
            <Link href="/females" className="btn btn-secondary">
              View All Breeding Females
            </Link>
          </div>
        </div>
      </section>

      {/* Puppies - #puppies */}
      <PuppiesSection />

      {/* Health Standards - #health */}
      <HealthSection />

      {/* Testimonials */}
      <TestimonialsSection />

      {/* Contact - #contact */}
      <ContactSection />
    </>
  );
}
