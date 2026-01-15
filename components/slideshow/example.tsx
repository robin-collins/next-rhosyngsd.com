/**
 * Example usage of the Slideshow component
 *
 * This file demonstrates how to integrate the slideshow
 * into a Next.js page component.
 */

import { Slideshow } from "@/components/slideshow";

// Example slide data
const heroSlides = [
  {
    id: "slide-1",
    imageUrl:
      "https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?w=1920&q=80",
    alt: "Majestic German Shepherd in show stance",
    title: "Breeding Excellence",
    subtitle: "One of Australia's most decorated German Shepherd kennels",
    cta: {
      label: "Inquire About Puppies",
      href: "/contact",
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
      label: "Learn About Our Heritage",
      href: "/heritage",
    },
  },
];

/**
 * Example 1: Full-featured slideshow (default)
 */
export function HeroSlideshowFull() {
  return (
    <Slideshow
      slides={heroSlides}
      autoAdvance={true}
      interval={5000}
      showIndicators={true}
      showArrows={true}
      showScrollIndicator={true}
    />
  );
}

/**
 * Example 2: Manual navigation only (no auto-advance)
 */
export function HeroSlideshowManual() {
  return (
    <Slideshow
      slides={heroSlides}
      autoAdvance={false}
      showIndicators={true}
      showArrows={true}
      showScrollIndicator={true}
    />
  );
}

/**
 * Example 3: Minimal slideshow (no controls)
 */
export function HeroSlideshowMinimal() {
  return (
    <Slideshow
      slides={heroSlides}
      autoAdvance={true}
      interval={6000}
      showIndicators={false}
      showArrows={false}
      showScrollIndicator={false}
    />
  );
}

/**
 * Example 4: Single slide (static hero)
 */
export function StaticHero() {
  const singleSlide = [
    {
      id: "hero",
      imageUrl: "/images/hero-main.jpg",
      alt: "Rhosyn German Shepherds kennel",
      title: "Welcome to Rhosyn",
      subtitle: "Breeding Excellence Since 1973",
      cta: {
        label: "Get Started",
        href: "/dogs",
      },
    },
  ];

  return (
    <Slideshow
      slides={singleSlide}
      autoAdvance={false}
      showIndicators={false}
      showArrows={false}
      showScrollIndicator={true}
    />
  );
}

/**
 * Example 5: Fast rotation for gallery-style slideshow
 */
export function GallerySlideshow() {
  return (
    <Slideshow
      slides={heroSlides}
      autoAdvance={true}
      interval={3000}
      showIndicators={true}
      showArrows={true}
      showScrollIndicator={false}
    />
  );
}

/**
 * Example 6: Integration in a page component
 */
export default function HomePage() {
  return (
    <>
      {/* Hero Slideshow */}
      <Slideshow
        slides={heroSlides}
        autoAdvance={true}
        interval={5000}
        showIndicators={true}
        showArrows={true}
        showScrollIndicator={true}
      />

      {/* Rest of page content */}
      <section className="py-3xl container mx-auto">
        <h2 className="font-display text-h2 mb-lg">Our Heritage</h2>
        <p className="text-text-secondary text-lg">
          Rhosyn German Shepherds has been breeding exceptional dogs since
          1973...
        </p>
      </section>
    </>
  );
}
