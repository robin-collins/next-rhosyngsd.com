"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import SlideImage from "./SlideImage";
import SlideContent from "./SlideContent";

export interface Slide {
  id: string;
  imageUrl: string;
  alt: string;
  title?: string;
  subtitle?: string;
  cta?: {
    label: string;
    href: string;
  };
}

export interface SlideshowProps {
  slides: Slide[];
  autoAdvance?: boolean;
  interval?: number;
  showIndicators?: boolean;
  showArrows?: boolean;
  showScrollIndicator?: boolean;
}

export default function Slideshow({
  slides,
  autoAdvance = true,
  interval = 5000,
  showIndicators = true,
  showArrows = true,
  showScrollIndicator = true,
}: SlideshowProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-advance functionality
  useEffect(() => {
    if (!autoAdvance || isPaused || slides.length <= 1) {
      return;
    }

    timerRef.current = setInterval(() => {
      setDirection("next");
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, interval);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [autoAdvance, isPaused, interval, slides.length]);

  // Navigation functions
  const goToSlide = useCallback(
    (index: number) => {
      if (index === currentIndex) return;
      setDirection(index > currentIndex ? "next" : "prev");
      setCurrentIndex(index);
    },
    [currentIndex],
  );

  const goToPrevious = useCallback(() => {
    setDirection("prev");
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const goToNext = useCallback(() => {
    setDirection("next");
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  // Touch/swipe support
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) {
      return;
    }

    const swipeDistance = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 50;

    if (Math.abs(swipeDistance) > minSwipeDistance) {
      if (swipeDistance > 0) {
        goToNext();
      } else {
        goToPrevious();
      }
    }

    touchStartX.current = null;
    touchEndX.current = null;
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        goToPrevious();
      } else if (e.key === "ArrowRight") {
        goToNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goToPrevious, goToNext]);

  const currentSlide = slides[currentIndex];

  return (
    <section
      className="bg-gsd-charcoal relative flex min-h-screen items-center overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      role="region"
      aria-label="Image slideshow"
      aria-roledescription="carousel"
    >
      {/* Slide Images */}
      <div className="absolute inset-0 z-0">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={`ease-smooth absolute inset-0 transition-opacity duration-1000 ${index === currentIndex ? "z-10 opacity-100" : "z-0 opacity-0"} `}
            aria-hidden={index !== currentIndex}
          >
            <SlideImage
              imageUrl={slide.imageUrl}
              alt={slide.alt}
              priority={index === 0}
            />
          </div>
        ))}
      </div>

      {/* Content Overlay */}
      <div className="relative z-20 w-full pt-32 pb-24">
        <SlideContent
          title={currentSlide.title}
          subtitle={currentSlide.subtitle}
          cta={currentSlide.cta}
          isActive={true}
        />
      </div>

      {/* Navigation Arrows */}
      {showArrows && slides.length > 1 && (
        <>
          {/* Previous Arrow */}
          <button
            onClick={goToPrevious}
            className="ease-smooth focus:ring-gold focus:ring-offset-gsd-charcoal group absolute top-1/2 left-4 z-30 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-white/10 backdrop-blur-sm transition-all duration-300 hover:scale-110 hover:bg-white/20 focus:ring-2 focus:ring-offset-2 focus:outline-none md:left-8 md:h-14 md:w-14"
            aria-label="Previous slide"
          >
            <svg
              className="h-6 w-6 text-white transition-transform group-hover:-translate-x-0.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          {/* Next Arrow */}
          <button
            onClick={goToNext}
            className="ease-smooth focus:ring-gold focus:ring-offset-gsd-charcoal group absolute top-1/2 right-4 z-30 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-white/10 backdrop-blur-sm transition-all duration-300 hover:scale-110 hover:bg-white/20 focus:ring-2 focus:ring-offset-2 focus:outline-none md:right-8 md:h-14 md:w-14"
            aria-label="Next slide"
          >
            <svg
              className="h-6 w-6 text-white transition-transform group-hover:translate-x-0.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </>
      )}

      {/* Dot Indicators */}
      {showIndicators && slides.length > 1 && (
        <div
          className="absolute bottom-24 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-md"
          role="tablist"
          aria-label="Slide indicators"
        >
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              onClick={() => goToSlide(index)}
              className={`ease-smooth focus:ring-gold focus:ring-offset-gsd-charcoal h-2 w-2 rounded-full transition-all duration-300 focus:ring-2 focus:ring-offset-2 focus:outline-none ${
                index === currentIndex
                  ? "bg-gold shadow-gold w-8"
                  : "bg-white/40 hover:bg-white/60"
              } `}
              role="tab"
              aria-label={`Go to slide ${index + 1}`}
              aria-selected={index === currentIndex}
              aria-controls={`slide-${slide.id}`}
            />
          ))}
        </div>
      )}

      {/* Scroll Indicator */}
      {showScrollIndicator && (
        <div className="font-body absolute bottom-8 left-1/2 z-30 flex -translate-x-1/2 animate-[fadeInUp_1s_ease-elegant_2s_forwards] flex-col items-center gap-2 text-xs font-medium tracking-widest text-white/70 uppercase opacity-0">
          <span>Scroll to explore</span>
          <div
            className="h-16 w-px bg-gradient-to-b from-white/50 to-transparent"
            style={{
              animation: "scrollPulse 2s ease-in-out infinite",
            }}
          />
        </div>
      )}

      {/* Pause indicator (for accessibility) */}
      {isPaused && autoAdvance && (
        <div
          className="absolute top-32 right-8 z-30 rounded border border-white/20 bg-white/10 px-3 py-2 text-xs font-medium text-white backdrop-blur-sm"
          role="status"
          aria-live="polite"
        >
          Paused
        </div>
      )}
    </section>
  );
}
