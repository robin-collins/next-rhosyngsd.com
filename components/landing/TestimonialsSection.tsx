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

    const interval = setInterval(() => {
      setActiveIndex((current) => (current + 1) % testimonials.length);
    }, 6000);

    return () => clearInterval(interval);
  }, [isPaused, testimonials.length]);

  // Touch swipe handlers
  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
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
        current === 0 ? testimonials.length - 1 : current - 1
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
      <div className="container mx-auto px-lg">
        {/* Header */}
        <div className="testimonials__header text-center mb-2xl">
          <span className="section-label">Testimonials</span>
          <h2>What Our Families Say</h2>
        </div>

        {/* Carousel Container */}
        <div
          className="testimonials__carousel max-w-[900px] mx-auto"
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
              role="region"
              aria-live="polite"
              aria-atomic="true"
            >
              {testimonials.map((testimonial, index) => (
                <div
                  key={index}
                  className="testimonials__slide flex-shrink-0 w-full px-md"
                  role="tabpanel"
                  id={`testimonial-${index}`}
                  aria-hidden={index !== activeIndex}
                >
                  <article className="testimonial-card bg-white rounded-2xl shadow-lg p-2xl relative">
                    {/* Quote Icon */}
                    <QuoteIcon className="testimonial-card__quote-icon absolute top-lg right-lg w-16 h-16 text-gsd-tan opacity-10" />

                    {/* Quote Text */}
                    <p className="testimonial-card__text font-display text-[1.35rem] italic text-text-primary mb-xl leading-relaxed relative z-10">
                      &ldquo;{testimonial.quote}&rdquo;
                    </p>

                    {/* Footer */}
                    <div className="testimonial-card__footer flex items-center gap-md flex-wrap">
                      {/* Avatar */}
                      <div className="testimonial-card__avatar w-14 h-14 rounded-full bg-soft-gray flex items-center justify-center flex-shrink-0">
                        <UserIcon className="w-8 h-8 text-gsd-tan" />
                      </div>

                      {/* Author Info */}
                      <div className="testimonial-card__author flex-1 min-w-0">
                        <p className="testimonial-card__name font-semibold text-text-primary text-[1rem] mb-0.5">
                          {testimonial.authorName}
                        </p>
                        <p className="testimonial-card__location text-[0.875rem] text-text-muted">
                          {testimonial.location}
                        </p>
                      </div>

                      {/* Badge */}
                      <span
                        className={`testimonial-card__badge px-4 py-1.5 rounded-full text-[0.75rem] font-semibold uppercase tracking-wide ${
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
              className="testimonials__nav flex justify-center gap-2 mt-xl"
              role="tablist"
              aria-label="Testimonial navigation"
            >
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  className={`testimonials__dot w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                    index === activeIndex
                      ? "bg-rhosyn-red w-8"
                      : "bg-gsd-tan/30 hover:bg-gsd-tan/50"
                  }`}
                  onClick={() => handleDotClick(index)}
                  role="tab"
                  aria-selected={index === activeIndex}
                  aria-controls={`testimonial-${index}`}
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
