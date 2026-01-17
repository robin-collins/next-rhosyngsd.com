import type { Metadata } from "next";
import Script from "next/script";
import Image from "next/image";
import Slideshow from "@/components/slideshow/Slideshow";
import { DogCardGrid } from "@/components/dogs/DogCardGrid";
import { DogCard } from "@/components/dogs/DogCard";
import Link from "next/link";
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

// Hero slideshow data
const heroSlides = [
  {
    id: "slide-1",
    imageUrl: "/public/images/photo-1589941013453-ec89f33b5e95.jpeg",
    alt: "Majestic German Shepherd in show stance",
    title: "Breeding Excellence Since 1973",
    subtitle: "One of Australia's most respected German Shepherd kennels",
    cta: {
      label: "Explore Our Dogs",
      href: "/dogs",
    },
  },
  {
    id: "slide-2",
    imageUrl: "/public/images/photo-1568393691622-c7ba131d63b4.jpeg",
    alt: "German Shepherd with championship rosette",
    title: "Championship Bloodlines",
    subtitle: "Over 50 years of breeding exceptional quality",
    cta: {
      label: "View Our Champions",
      href: "/dogs",
    },
  },
  {
    id: "slide-3",
    imageUrl: "/public/images/photo-1545203986-9e7f76888d6f.jpeg",
    alt: "German Shepherd family with puppies",
    title: "Family Companions",
    subtitle: "Renowned for soundness of character and temperament",
    cta: {
      label: "Contact Us",
      href: "/contact",
    },
  },
];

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

// Fetch latest news
async function getLatestNews() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const response = await fetch(`${baseUrl}/api/latest-news?limit=3`, {
      next: { revalidate: 3600 }, // Revalidate every hour
    });

    if (!response.ok) {
      console.error("Failed to fetch latest news:", response.statusText);
      return [];
    }

    const data = await response.json();
    return data.news || [];
  } catch (error) {
    console.error("Error fetching latest news:", error);
    return [];
  }
}

export default async function Home() {
  const { studDogs, females } = await getFeaturedDogs();
  const latestNews = await getLatestNews();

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
    sameAs: [
      // Add social media links here when available
    ],
  };

  return (
    <div className="bg-warm-white min-h-screen">
      {/* JSON-LD Structured Data */}
      <Script
        id="organization-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />

      {/* Hero Slideshow */}
      <Slideshow
        slides={heroSlides}
        autoAdvance={true}
        interval={5000}
        showIndicators={true}
        showArrows={true}
        showScrollIndicator={true}
      />

      {/* Featured Stud Dogs Section */}
      {studDogs.length > 0 && (
        <section className="py-2xl bg-warm-white">
          <div className="max-w-container container mx-auto px-4">
            <div className="mb-xl text-center">
              <h2 className="font-display text-h2 text-text-primary mb-md">
                Featured Stud Dogs
              </h2>
              <p className="text-text-secondary max-w-narrow mx-auto text-lg">
                Outstanding males available for stud service, selected for their
                exceptional conformation, temperament, and champion bloodlines.
              </p>
            </div>

            <DogCardGrid columns={3}>
              {studDogs.map((dog: Dog) => (
                <DogCard key={dog.id} dog={dog} priority={true} />
              ))}
            </DogCardGrid>

            <div className="mt-xl text-center">
              <Link
                href="/stud-dogs"
                className="bg-rhosyn-red hover:bg-rhosyn-crimson inline-block rounded-lg px-8 py-4 font-semibold text-white transition-all duration-300 hover:shadow-lg"
              >
                View All Stud Dogs
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* About Rhosyn Section */}
      <section className="py-2xl from-soft-gray to-warm-white bg-gradient-to-b">
        <div className="max-w-container container mx-auto px-4">
          <div className="gap-xl grid items-center md:grid-cols-2">
            <div>
              <h2 className="font-display text-h2 text-text-primary mb-lg">
                About Rhosyn German Shepherds
              </h2>

              <div className="space-y-md">
                <div className="border-gold border-l-4 pl-6">
                  <h3 className="font-display text-h4 text-text-primary mb-sm">
                    1973
                  </h3>
                  <p className="text-text-secondary">
                    Rhosyn Kennels was founded with a commitment to breeding
                    exceptional German Shepherds.
                  </p>
                </div>

                <div className="border-gold border-l-4 pl-6">
                  <h3 className="font-display text-h4 text-text-primary mb-sm">
                    50+ Years
                  </h3>
                  <p className="text-text-secondary">
                    Over five decades of dedication to the breed, producing
                    champions and family companions.
                  </p>
                </div>

                <div className="border-gold border-l-4 pl-6">
                  <h3 className="font-display text-h4 text-text-primary mb-sm">
                    53,000+ Records
                  </h3>
                  <p className="text-text-secondary">
                    Comprehensive pedigree database spanning 5+ generations,
                    documenting our commitment to excellence.
                  </p>
                </div>
              </div>

              <div className="mt-lg">
                <Link
                  href="/about"
                  className="border-rhosyn-red text-rhosyn-red hover:bg-rhosyn-red inline-block rounded-lg border-2 px-8 py-4 font-semibold transition-all duration-300 hover:text-white"
                >
                  Learn More About Us
                </Link>
              </div>
            </div>

            <div className="relative h-96 min-h-96 overflow-hidden rounded-xl shadow-lg md:h-full">
              <Image
                src="/public/images/photo-1568393691622-c7ba131d63b4.jpeg"
                alt="Rhosyn German Shepherds heritage"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Breeding Females Section */}
      {females.length > 0 && (
        <section className="py-2xl bg-warm-white">
          <div className="max-w-container container mx-auto px-4">
            <div className="mb-xl text-center">
              <h2 className="font-display text-h2 text-text-primary mb-md">
                Featured Breeding Females
              </h2>
              <p className="text-text-secondary max-w-narrow mx-auto text-lg">
                Exceptional females from our breeding program, carefully
                selected for their outstanding qualities and pedigrees.
              </p>
            </div>

            <DogCardGrid columns={3}>
              {females.map((dog: Dog) => (
                <DogCard key={dog.id} dog={dog} />
              ))}
            </DogCardGrid>

            <div className="mt-xl text-center">
              <Link
                href="/females"
                className="bg-rhosyn-red hover:bg-rhosyn-crimson inline-block rounded-lg px-8 py-4 font-semibold text-white transition-all duration-300 hover:shadow-lg"
              >
                View All Breeding Females
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Latest News Section */}
      {latestNews.length > 0 && (
        <section className="py-2xl from-soft-gray to-warm-white bg-gradient-to-b">
          <div className="max-w-container container mx-auto px-4">
            <div className="mb-xl text-center">
              <h2 className="font-display text-h2 text-text-primary mb-md">
                Latest News
              </h2>
              <p className="text-text-secondary max-w-narrow mx-auto text-lg">
                Stay up to date with the latest announcements from Rhosyn German
                Shepherds.
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              {latestNews.map(
                (newsItem: {
                  id: number | string;
                  slug: string;
                  featuredImage?: { url: string; alt: string };
                  publishedAt: string;
                  title: string;
                  excerpt?: string;
                }) => (
                  <Link
                    key={newsItem.id}
                    href={`/news/${newsItem.slug}`}
                    className="group bg-warm-white border-soft-gray overflow-hidden rounded-lg border transition-all duration-300 hover:shadow-lg"
                  >
                    {newsItem.featuredImage && (
                      <div className="relative h-48 overflow-hidden">
                        <Image
                          src={newsItem.featuredImage.url}
                          alt={newsItem.featuredImage.alt}
                          width={800}
                          height={192}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                    )}

                    <div className="p-6">
                      <div className="text-text-muted mb-2 text-sm">
                        {new Date(newsItem.publishedAt).toLocaleDateString(
                          "en-US",
                          {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          },
                        )}
                      </div>

                      <h3 className="font-display text-text-primary group-hover:text-rhosyn-red mb-3 text-xl font-semibold transition-colors">
                        {newsItem.title}
                      </h3>

                      {newsItem.excerpt && (
                        <p className="text-text-secondary line-clamp-3">
                          {newsItem.excerpt}
                        </p>
                      )}

                      <div className="text-rhosyn-red mt-4 font-medium group-hover:underline">
                        Read More →
                      </div>
                    </div>
                  </Link>
                ),
              )}
            </div>

            <div className="mt-xl text-center">
              <Link
                href="/news"
                className="border-rhosyn-red text-rhosyn-red hover:bg-rhosyn-red inline-block rounded-lg border-2 px-8 py-4 font-semibold transition-all duration-300 hover:text-white"
              >
                View All News
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-2xl bg-gsd-charcoal text-white">
        <div className="max-w-narrow container mx-auto px-4 text-center">
          <h2 className="font-display text-h2 mb-md">Ready to Learn More?</h2>
          <p className="text-text-on-dark mb-xl text-lg">
            Whether you&apos;re looking for a family companion, show prospect,
            or breeding partner, we&apos;d love to hear from you.
          </p>

          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              href="/contact"
              className="bg-rhosyn-red hover:bg-rhosyn-crimson inline-block rounded-lg px-8 py-4 font-semibold text-white transition-all duration-300 hover:shadow-lg"
            >
              Contact Us
            </Link>

            <Link
              href="/dogs"
              className="hover:text-gsd-charcoal inline-block rounded-lg border-2 border-white px-8 py-4 font-semibold text-white transition-all duration-300 hover:bg-white"
            >
              Browse Pedigree Database
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
