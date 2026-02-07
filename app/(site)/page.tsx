import type { Metadata } from "next";
import Script from "next/script";
import Link from "next/link";
import { getPayload } from "payload";
import config from "@payload-config";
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
import { getDogPhotosByDogId } from "@/lib/dog-photos";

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
      cache: "no-store",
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

/**
 * Convert an absolute PayloadCMS URL to a relative path.
 * PayloadCMS prefixes URLs with PAYLOAD_PUBLIC_SERVER_URL (e.g. https://rhosyngsd.com),
 * but we need relative paths so next/image works in both dev and production.
 */
function toRelativeUrl(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.pathname;
  } catch {
    // Already a relative path
    return url;
  }
}

/**
 * Fetch all photo URLs for a dog from PayloadCMS
 */
async function getDogPhotoUrls(dogId: number): Promise<string[]> {
  try {
    const photos = await getDogPhotosByDogId(dogId);
    return photos
      .map((p) => {
        const raw = p.thumbnailUrl || p.url || null;
        return raw ? toRelativeUrl(raw) : null;
      })
      .filter((url): url is string => url !== null);
  } catch {
    return [];
  }
}

/**
 * Fetch photo URLs for an array of dogs in parallel
 */
async function fetchDogPhotos(dogs: Dog[]): Promise<Map<number, string[]>> {
  const photoMap = new Map<number, string[]>();
  const dogsWithIds = dogs.filter((dog): dog is Dog & { id: number } => dog.id != null);
  const results = await Promise.all(
    dogsWithIds.map(async (dog) => {
      const urls = await getDogPhotoUrls(dog.id);
      return { id: dog.id, urls };
    })
  );
  for (const { id, urls } of results) {
    if (urls.length > 0) photoMap.set(id, urls);
  }
  return photoMap;
}

async function getLandingContent() {
  try {
    const payload = await getPayload({ config });

    const [timelineResult, statsResult, testimonialsResult] = await Promise.all([
      payload.find({ collection: "heritage-timeline", sort: "sortOrder", limit: 20 }),
      payload.find({ collection: "achievement-stats", sort: "sortOrder", limit: 20 }),
      payload.find({ collection: "testimonials", where: { featured: { equals: true } }, sort: "sortOrder", limit: 20 }),
    ]);

    return {
      timelineItems: timelineResult.docs.map((d) => ({
        year: d.year,
        title: d.title,
        description: typeof d.description === 'string' ? d.description : '',
      })),
      stats: statsResult.docs.map((d) => ({
        icon: d.icon,
        number: d.number,
        suffix: d.suffix || null,
        label: d.label,
      })),
      testimonials: testimonialsResult.docs.map((d) => ({
        quote: d.quote,
        authorName: d.authorName,
        location: d.location || "",
        type: d.type as "companion" | "show",
      })),
    };
  } catch (error) {
    console.error("Error fetching landing content:", error);
    return { timelineItems: [], stats: [], testimonials: [] };
  }
}

export default async function Home() {
  const [{ studDogs, females }, landingContent] = await Promise.all([
    getFeaturedDogs(),
    getLandingContent(),
  ]);

  // Fetch photos from PayloadCMS for all featured dogs in parallel
  const allFeatured = [...studDogs, ...females];
  const photoMap = await fetchDogPhotos(allFeatured);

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
      <HeritageSection
        {...(landingContent.timelineItems.length > 0
          ? { timelineItems: landingContent.timelineItems }
          : {})}
      />

      {/* Achievements - #achievements */}
      <AchievementsSection
        {...(landingContent.stats.length > 0
          ? { stats: landingContent.stats }
          : {})}
      />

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
                <DogCard key={dog.id} dog={dog} photoUrls={dog.id != null ? photoMap.get(dog.id) : undefined} priority={true} />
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
                <DogCard key={dog.id} dog={dog} photoUrls={dog.id != null ? photoMap.get(dog.id) : undefined} />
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
      <TestimonialsSection
        {...(landingContent.testimonials.length > 0
          ? { testimonials: landingContent.testimonials }
          : {})}
      />

      {/* Contact - #contact */}
      <ContactSection />
    </>
  );
}
