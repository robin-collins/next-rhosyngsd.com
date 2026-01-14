'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import SlideImage from './SlideImage';
import SlideContent from './SlideContent';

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
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-advance functionality
  useEffect(() => {
    if (!autoAdvance || isPaused || slides.length <= 1) {
      return;
    }

    timerRef.current = setInterval(() => {
      setDirection('next');
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, interval);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [autoAdvance, isPaused, interval, slides.length]);

  // Navigation functions
  const goToSlide = useCallback((index: number) => {
    if (index === currentIndex) return;
    setDirection(index > currentIndex ? 'next' : 'prev');
    setCurrentIndex(index);
  }, [currentIndex]);

  const goToPrevious = useCallback(() => {
    setDirection('prev');
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const goToNext = useCallback(() => {
    setDirection('next');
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
      if (e.key === 'ArrowLeft') {
        goToPrevious();
      } else if (e.key === 'ArrowRight') {
        goToNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToPrevious, goToNext]);

  const currentSlide = slides[currentIndex];

  return (
    <section
      className="relative min-h-screen flex items-center overflow-hidden bg-gsd-charcoal"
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
            className={`
              absolute inset-0 transition-opacity duration-1000 ease-smooth
              ${index === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'}
            `}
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
            className="
              absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-30
              w-12 h-12 md:w-14 md:h-14
              flex items-center justify-center
              bg-white/10 hover:bg-white/20
              backdrop-blur-sm
              border border-white/30
              rounded-full
              transition-all duration-300 ease-smooth
              hover:scale-110
              focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-gsd-charcoal
              group
            "
            aria-label="Previous slide"
          >
            <svg
              className="w-6 h-6 text-white transition-transform group-hover:-translate-x-0.5"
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
            className="
              absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-30
              w-12 h-12 md:w-14 md:h-14
              flex items-center justify-center
              bg-white/10 hover:bg-white/20
              backdrop-blur-sm
              border border-white/30
              rounded-full
              transition-all duration-300 ease-smooth
              hover:scale-110
              focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-gsd-charcoal
              group
            "
            aria-label="Next slide"
          >
            <svg
              className="w-6 h-6 text-white transition-transform group-hover:translate-x-0.5"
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
          className="
            absolute bottom-24 left-1/2 -translate-x-1/2 z-30
            flex items-center gap-3
            px-4 py-3
            bg-white/5 backdrop-blur-md
            border border-white/10
            rounded-full
          "
          role="tablist"
          aria-label="Slide indicators"
        >
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              onClick={() => goToSlide(index)}
              className={`
                w-2 h-2 rounded-full
                transition-all duration-300 ease-smooth
                focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-gsd-charcoal
                ${
                  index === currentIndex
                    ? 'w-8 bg-gold shadow-gold'
                    : 'bg-white/40 hover:bg-white/60'
                }
              `}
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
        <div
          className="
            absolute bottom-8 left-1/2 -translate-x-1/2 z-30
            flex flex-col items-center gap-2
            text-white/70 text-xs font-body font-medium
            tracking-widest uppercase
            opacity-0 animate-[fadeInUp_1s_ease-elegant_2s_forwards]
          "
        >
          <span>Scroll to explore</span>
          <div
            className="w-px h-16 bg-gradient-to-b from-white/50 to-transparent"
            style={{
              animation: 'scrollPulse 2s ease-in-out infinite'
            }}
          />
        </div>
      )}

      {/* Pause indicator (for accessibility) */}
      {isPaused && autoAdvance && (
        <div
          className="
            absolute top-32 right-8 z-30
            px-3 py-2
            bg-white/10 backdrop-blur-sm
            border border-white/20
            rounded text-white text-xs font-medium
          "
          role="status"
          aria-live="polite"
        >
          Paused
        </div>
      )}
    </section>
  );
}
