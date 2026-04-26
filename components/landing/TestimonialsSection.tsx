"use client";

import { useState, useEffect, useRef } from "react";
import { QuoteIcon, UserIcon } from "@/components/icons";

interface Testimonial {
  quote: string;
  authorName: string;
  location: string;
  type: "companion" | "show";
}

interface TestimonialsSectionProps {
  testimonials?: Testimonial[];
}

const defaultTestimonials: Testimonial[] = [
  {
    quote:
      "Our Rhosyn German Shepherd has the most wonderful temperament. Stephen's knowledge and dedication to the breed is evident in every puppy he produces. The ongoing support we've received has been invaluable.",
    authorName: "The Mitchell Family",
    location: "Adelaide, South Australia",
    type: "companion",
  },
  {
    quote:
      "Consistently producing dogs of excellent type and soundness. The commitment to health testing and breed survey gives us complete confidence. Our Rhosyn dog has been a consistent winner in the show ring.",
    authorName: "Sarah K.",
    location: "Melbourne, Victoria",
    type: "show",
  },
  {
    quote:
      "We've had German Shepherds for 20 years, and our Rhosyn boy is simply the best we've ever owned. His temperament, structure, and that beautiful 'Rhosyn Red' pigmentation — he turns heads everywhere we go.",
    authorName: "James & Helen P.",
    location: "Perth, Western Australia",
    type: "companion",
  },
];

export default function TestimonialsSection({
  testimonials = defaultTestimonials,
}: TestimonialsSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  // Auto-advance carousel every 6 seconds
  useEffect(() => {
    if (isPaused || testimonials.length <= 1) return;

    // Respect reduced motion preference
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const interval = setInterval(() => {
      setActiveIndex((current) => (current + 1) % testimonials.length);
    }, 6000);

    return () => clearInterval(interval);
  }, [isPaused, testimonials.length]);

  // Touch swipe handlers
  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    const touch = e.targetTouches[0];
    if (touch) {
      setTouchStart(touch.clientX);
    }
  };

  const onTouchMove = (e: React.TouchEvent) => {
    const touch = e.targetTouches[0];
    if (touch) {
      setTouchEnd(touch.clientX);
    }
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;

    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      setActiveIndex((current) => (current + 1) % testimonials.length);
    }
    if (isRightSwipe) {
      setActiveIndex((current) =>
        current === 0 ? testimonials.length - 1 : current - 1,
      );
    }
  };

  const handleDotClick = (index: number) => {
    setActiveIndex(index);
  };

  return (
    <section
      className="testimonials py-3xl bg-cream"
      id="testimonials"
      aria-label="Client testimonials"
    >
      <div className="px-lg container mx-auto">
        {/* Header */}
        <div className="testimonials__header mb-2xl text-center">
          <span className="section-label">Testimonials</span>
          <h2>What Our Families Say</h2>
        </div>

        {/* Carousel Container */}
        <div
          className="testimonials__carousel mx-auto max-w-[900px]"
          role="region"
          aria-roledescription="carousel"
          aria-label="Customer testimonials"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Track */}
          <div
            className="testimonials__track-wrapper overflow-hidden"
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
            <div
              ref={trackRef}
              className="testimonials__track flex transition-transform duration-500 ease-out"
              style={{
                transform: `translateX(-${activeIndex * 100}%)`,
              }}
              aria-live="polite"
              aria-atomic="true"
            >
              {testimonials.map((testimonial, index) => (
                <div
                  key={index}
                  className="testimonials__slide px-md w-full flex-shrink-0"
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`Slide ${index + 1} of ${testimonials.length}`}
                  aria-hidden={index !== activeIndex}
                  id={`testimonial-panel-${index}`}
                  aria-labelledby={`testimonial-tab-${index}`}
                >
                  <article className="testimonial-card p-2xl relative rounded-2xl bg-white shadow-lg">
                    {/* Quote Icon */}
                    <QuoteIcon className="testimonial-card__quote-icon top-lg right-lg text-gsd-tan absolute h-16 w-16 opacity-10" />

                    {/* Quote Text */}
                    <p className="testimonial-card__text font-display text-text-primary mb-xl relative z-10 text-[1.35rem] leading-relaxed italic">
                      &ldquo;{testimonial.quote}&rdquo;
                    </p>

                    {/* Footer */}
                    <div className="testimonial-card__footer gap-md flex flex-wrap items-center">
                      {/* Avatar */}
                      <div className="testimonial-card__avatar bg-soft-gray flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full">
                        <UserIcon className="text-gsd-tan h-8 w-8" />
                      </div>

                      {/* Author Info */}
                      <div className="testimonial-card__author min-w-0 flex-1">
                        <p className="testimonial-card__name text-text-primary mb-0.5 text-[1rem] font-semibold">
                          {testimonial.authorName}
                        </p>
                        <p className="testimonial-card__location text-text-muted text-[0.875rem]">
                          {testimonial.location}
                        </p>
                      </div>

                      {/* Badge */}
                      <span
                        className={`testimonial-card__badge rounded-full px-4 py-1.5 text-[0.75rem] font-semibold tracking-wide uppercase ${
                          testimonial.type === "show"
                            ? "bg-gold text-gsd-black"
                            : "bg-rhosyn-red text-white"
                        }`}
                      >
                        {testimonial.type}
                      </span>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </div>

          {/* Dot Navigation */}
          {testimonials.length > 1 && (
            <nav
              className="testimonials__nav mt-xl flex justify-center gap-2"
              role="tablist"
              aria-label="Testimonial navigation"
            >
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  id={`testimonial-tab-${index}`}
                  className={`testimonials__dot h-2.5 w-2.5 rounded-full transition-all duration-300 ${
                    index === activeIndex
                      ? "bg-rhosyn-red w-8"
                      : "bg-gsd-tan/30 hover:bg-gsd-tan/50"
                  }`}
                  onClick={() => handleDotClick(index)}
                  role="tab"
                  aria-selected={index === activeIndex}
                  aria-controls={`testimonial-panel-${index}`}
                  aria-label={`View testimonial ${index + 1} of ${testimonials.length}`}
                />
              ))}
            </nav>
          )}
        </div>
      </div>
    </section>
  );
}
