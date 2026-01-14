import type { Metadata } from "next";
import Script from "next/script";
import Slideshow from "@/components/slideshow/Slideshow";
import { DogCardGrid } from "@/components/dogs/DogCardGrid";
import { DogCard } from "@/components/dogs/DogCard";
import Link from "next/link";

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
    imageUrl:
      "https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?w=1920&q=80",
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
    imageUrl:
      "https://images.unsplash.com/photo-1568393691622-c7ba131d63b4?w=1920&q=80",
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
    imageUrl:
      "https://images.unsplash.com/photo-1545203986-9e7f76888d6f?w=1920&q=80",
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
    <div className="min-h-screen bg-warm-white">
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
          <div className="container mx-auto px-4 max-w-container">
            <div className="text-center mb-xl">
              <h2 className="font-display text-h2 text-text-primary mb-md">
                Featured Stud Dogs
              </h2>
              <p className="text-lg text-text-secondary max-w-narrow mx-auto">
                Outstanding males available for stud service, selected for their
                exceptional conformation, temperament, and champion bloodlines.
              </p>
            </div>

            <DogCardGrid columns={3}>
              {studDogs.map((dog: any) => (
                <DogCard key={dog.id} dog={dog} priority={true} />
              ))}
            </DogCardGrid>

            <div className="text-center mt-xl">
              <Link
                href="/stud-dogs"
                className="inline-block px-8 py-4 bg-rhosyn-red text-white font-semibold rounded-lg hover:bg-rhosyn-crimson transition-all duration-300 hover:shadow-lg"
              >
                View All Stud Dogs
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* About Rhosyn Section */}
      <section className="py-2xl bg-gradient-to-b from-soft-gray to-warm-white">
        <div className="container mx-auto px-4 max-w-container">
          <div className="grid md:grid-cols-2 gap-xl items-center">
            <div>
              <h2 className="font-display text-h2 text-text-primary mb-lg">
                About Rhosyn German Shepherds
              </h2>

              <div className="space-y-md">
                <div className="border-l-4 border-gold pl-6">
                  <h3 className="font-display text-h4 text-text-primary mb-sm">
                    1973
                  </h3>
                  <p className="text-text-secondary">
                    Rhosyn Kennels was founded with a commitment to breeding
                    exceptional German Shepherds.
                  </p>
                </div>

                <div className="border-l-4 border-gold pl-6">
                  <h3 className="font-display text-h4 text-text-primary mb-sm">
                    50+ Years
                  </h3>
                  <p className="text-text-secondary">
                    Over five decades of dedication to the breed, producing
                    champions and family companions.
                  </p>
                </div>

                <div className="border-l-4 border-gold pl-6">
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
                  className="inline-block px-8 py-4 border-2 border-rhosyn-red text-rhosyn-red font-semibold rounded-lg hover:bg-rhosyn-red hover:text-white transition-all duration-300"
                >
                  Learn More About Us
                </Link>
              </div>
            </div>

            <div className="relative h-96 md:h-full min-h-96 rounded-xl overflow-hidden shadow-lg">
              <img
                src="https://images.unsplash.com/photo-1568393691622-c7ba131d63b4?w=800&q=80"
                alt="Rhosyn German Shepherds heritage"
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Breeding Females Section */}
      {females.length > 0 && (
        <section className="py-2xl bg-warm-white">
          <div className="container mx-auto px-4 max-w-container">
            <div className="text-center mb-xl">
              <h2 className="font-display text-h2 text-text-primary mb-md">
                Featured Breeding Females
              </h2>
              <p className="text-lg text-text-secondary max-w-narrow mx-auto">
                Exceptional females from our breeding program, carefully selected
                for their outstanding qualities and pedigrees.
              </p>
            </div>

            <DogCardGrid columns={3}>
              {females.map((dog: any) => (
                <DogCard key={dog.id} dog={dog} />
              ))}
            </DogCardGrid>

            <div className="text-center mt-xl">
              <Link
                href="/females"
                className="inline-block px-8 py-4 bg-rhosyn-red text-white font-semibold rounded-lg hover:bg-rhosyn-crimson transition-all duration-300 hover:shadow-lg"
              >
                View All Breeding Females
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Latest News Section */}
      {latestNews.length > 0 && (
        <section className="py-2xl bg-gradient-to-b from-soft-gray to-warm-white">
          <div className="container mx-auto px-4 max-w-container">
            <div className="text-center mb-xl">
              <h2 className="font-display text-h2 text-text-primary mb-md">
                Latest News
              </h2>
              <p className="text-lg text-text-secondary max-w-narrow mx-auto">
                Stay up to date with the latest announcements from Rhosyn German
                Shepherds.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {latestNews.map((newsItem: any) => (
                <Link
                  key={newsItem.id}
                  href={`/news/${newsItem.slug}`}
                  className="group bg-warm-white rounded-lg overflow-hidden border border-soft-gray hover:shadow-lg transition-all duration-300"
                >
                  {newsItem.featuredImage && (
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={newsItem.featuredImage.url}
                        alt={newsItem.featuredImage.alt}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}

                  <div className="p-6">
                    <div className="text-sm text-text-muted mb-2">
                      {new Date(newsItem.publishedAt).toLocaleDateString(
                        "en-US",
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        }
                      )}
                    </div>

                    <h3 className="font-display text-xl font-semibold text-text-primary mb-3 group-hover:text-rhosyn-red transition-colors">
                      {newsItem.title}
                    </h3>

                    {newsItem.excerpt && (
                      <p className="text-text-secondary line-clamp-3">
                        {newsItem.excerpt}
                      </p>
                    )}

                    <div className="mt-4 text-rhosyn-red font-medium group-hover:underline">
                      Read More →
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            <div className="text-center mt-xl">
              <Link
                href="/news"
                className="inline-block px-8 py-4 border-2 border-rhosyn-red text-rhosyn-red font-semibold rounded-lg hover:bg-rhosyn-red hover:text-white transition-all duration-300"
              >
                View All News
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-2xl bg-gsd-charcoal text-white">
        <div className="container mx-auto px-4 max-w-narrow text-center">
          <h2 className="font-display text-h2 mb-md">Ready to Learn More?</h2>
          <p className="text-lg text-text-on-dark mb-xl">
            Whether you're looking for a family companion, show prospect, or
            breeding partner, we'd love to hear from you.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/contact"
              className="inline-block px-8 py-4 bg-rhosyn-red text-white font-semibold rounded-lg hover:bg-rhosyn-crimson transition-all duration-300 hover:shadow-lg"
            >
              Contact Us
            </Link>

            <Link
              href="/dogs"
              className="inline-block px-8 py-4 border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-gsd-charcoal transition-all duration-300"
            >
              Browse Pedigree Database
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
