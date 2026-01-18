"use client";

import Image from "next/image";
import { Award, Mail, Phone } from "lucide-react";

interface HeroSectionProps {
  establishedYear?: number;
  location?: string;
  yearsExcellence?: number;
}

export default function HeroSection({
  establishedYear = 1973,
  location = "Willunga, South Australia",
  yearsExcellence = 50,
}: HeroSectionProps) {
  return (
    <section
      className="hero relative min-h-screen flex items-center overflow-hidden bg-gsd-charcoal"
      id="home"
    >
      {/* Background */}
      <div className="hero__background absolute inset-0 z-[1]">
        {/* Hero Image */}
        <Image
          src="https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?w=1920&q=80"
          alt="Majestic German Shepherd in show stance"
          fill
          className="hero__image object-cover object-center"
          style={{
            opacity: 0,
            animation: "heroImageFade 1.5s ease-out 0.3s forwards",
          }}
          priority
        />

        {/* Overlay Gradient */}
        <div
          className="hero__overlay absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg, rgba(13, 13, 13, 0.85) 0%, rgba(13, 13, 13, 0.6) 40%, rgba(139, 0, 0, 0.3) 100%)",
          }}
        />

        {/* Pattern Overlay */}
        <div
          className="hero__pattern absolute inset-0"
          style={{
            backgroundImage: `
              radial-gradient(circle at 20% 80%, rgba(178, 34, 52, 0.15) 0%, transparent 50%),
              radial-gradient(circle at 80% 20%, rgba(212, 175, 55, 0.1) 0%, transparent 40%)
            `,
            opacity: 0,
            animation: "patternFade 2s ease-out 0.5s forwards",
          }}
        />
      </div>

      {/* Content */}
      <div className="hero__content container mx-auto px-lg relative z-10 pt-[120px]">
        {/* Heritage Badge */}
        <div
          className="hero__heritage-badge inline-flex items-center gap-sm px-md py-sm rounded-full mb-lg"
          style={{
            background: "rgba(212, 175, 55, 0.15)",
            border: "1px solid var(--gold)",
            opacity: 0,
            transform: "translateY(20px)",
            animation: "fadeUp 0.8s ease-out 0.8s forwards",
          }}
        >
          <Award className="w-5 h-5 text-gold" aria-hidden="true" />
          <span className="text-[0.75rem] font-semibold tracking-[0.15em] uppercase text-gold">
            Est. {establishedYear} · {location}
          </span>
        </div>

        {/* Title */}
        <h1
          className="hero__title text-white mb-md max-w-[800px] text-h1"
          style={{
            opacity: 0,
            transform: "translateY(30px)",
            animation: "fadeUp 1s ease-out 1s forwards",
          }}
        >
          Breeding <span className="text-rhosyn-light italic">Excellence</span>
          <br />
          For Over {yearsExcellence} Years
        </h1>

        {/* Subtitle */}
        <p
          className="hero__subtitle font-display text-[clamp(1.25rem,2.5vw,1.75rem)] font-normal italic text-gsd-tan max-w-[600px] mb-xl"
          style={{
            opacity: 0,
            transform: "translateY(30px)",
            animation: "fadeUp 1s ease-out 1.2s forwards",
          }}
        >
          One of Australia&apos;s most decorated German Shepherd kennels,
          renowned for soundness of character and exceptional quality.
        </p>

        {/* CTAs */}
        <div
          className="hero__ctas flex flex-wrap gap-md"
          style={{
            opacity: 0,
            transform: "translateY(30px)",
            animation: "fadeUp 1s ease-out 1.4s forwards",
          }}
        >
          <a
            href="mailto:stephen@rhosyngsd.com?subject=Puppy%20Inquiry%20-%20Rhosyn%20German%20Shepherds"
            className="btn btn-primary flex items-center gap-sm"
          >
            <Mail className="w-[18px] h-[18px]" aria-hidden="true" />
            Inquire About Puppies
          </a>
          <a
            href="tel:+61419212749"
            className="btn btn-ghost flex items-center gap-sm"
          >
            <Phone className="w-[18px] h-[18px]" aria-hidden="true" />
            Call Stephen
          </a>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div
        className="hero__scroll-indicator absolute bottom-xl left-1/2 -translate-x-1/2 flex flex-col items-center gap-sm text-white/50 text-[0.7rem] tracking-[0.1em] uppercase"
        style={{
          opacity: 0,
          animation: "fadeUp 1s ease-out 2s forwards",
        }}
      >
        <span>Scroll to explore</span>
        <div
          className="hero__scroll-line w-px h-[60px]"
          style={{
            background:
              "linear-gradient(to bottom, rgba(255, 255, 255, 0.5), transparent)",
            animation: "scrollPulse 2s infinite",
          }}
        />
      </div>
    </section>
  );
}
