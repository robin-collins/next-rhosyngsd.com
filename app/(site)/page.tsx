import type { Metadata } from "next";
import Script from "next/script";
import {
  HeroSection,
  HeritageSection,
  AchievementsSection,
  PuppiesSection,
  HealthSection,
  GallerySection,
  TestimonialsSection,
  ContactSection,
} from "@/components/landing";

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

export default function Home() {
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

      {/* Puppies - #puppies */}
      <PuppiesSection />

      {/* Health Standards - #health */}
      <HealthSection />

      {/* Gallery - #gallery */}
      <GallerySection />

      {/* Testimonials */}
      <TestimonialsSection />

      {/* Contact - #contact */}
      <ContactSection />
    </>
  );
}
