/**
 * DogPhotoCarousel Component
 * Photo carousel for dog profile pages
 *
 * Features:
 * - Single photo: Display as single image (no carousel controls)
 * - Multiple photos: Display as carousel with navigation
 * - No photos: Show placeholder image
 * - Swipe support for mobile
 * - Keyboard navigation
 */

"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import Image from "next/image";
import { DogPhoto } from "./DogPhoto";
import type { DogPhotoData } from "@/lib/dog-photos";

interface DogPhotoCarouselProps {
  photos: DogPhotoData[];
  dogName: string;
  className?: string;
}

export const DogPhotoCarousel: React.FC<DogPhotoCarouselProps> = ({
  photos,
  dogName,
  className = "",
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  // Navigation functions
  const goToPrevious = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + photos.length) % photos.length);
  }, [photos.length]);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % photos.length);
  }, [photos.length]);

  const goToSlide = useCallback((index: number) => {
    setCurrentIndex(index);
  }, []);

  // Touch/swipe support
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0]?.clientX ?? null;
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
    if (photos.length <= 1) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        goToPrevious();
      } else if (e.key === "ArrowRight") {
        goToNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goToPrevious, goToNext, photos.length]);

  // No photos - show placeholder
  if (photos.length === 0) {
    return (
      <div className={`relative ${className}`}>
        <DogPhoto
          src={null}
          alt={`Photo of ${dogName}`}
          className="rounded-lg shadow-lg"
          priority
        />
      </div>
    );
  }

  // Single photo - display without carousel controls
  if (photos.length === 1) {
    const photo = photos[0]!;
    return (
      <div className={`relative ${className}`}>
        <DogPhoto
          src={photo.carouselUrl || photo.url}
          alt={photo.caption || `Photo of ${dogName}`}
          className="rounded-lg shadow-lg"
          priority
        />
        {photo.caption && (
          <p className="text-text-muted mt-2 text-center text-sm">
            {photo.caption}
          </p>
        )}
      </div>
    );
  }

  // Multiple photos - display as carousel
  const currentPhoto = photos[currentIndex]!;

  return (
    <div
      className={`relative ${className}`}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      role="region"
      aria-label="Dog photo carousel"
      aria-roledescription="carousel"
    >
      {/* Photo Display */}
      <div className="bg-soft-gray relative aspect-[4/3] overflow-hidden rounded-lg shadow-lg">
        {photos.map((photo, index) => (
          <div
            key={photo.id}
            className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${index === currentIndex ? "z-10 opacity-100" : "z-0 opacity-0"} `}
            aria-hidden={index !== currentIndex}
          >
            <DogPhoto
              src={photo.carouselUrl || photo.url}
              alt={photo.caption || `Photo ${index + 1} of ${dogName}`}
              className="h-full w-full object-cover"
              priority={index === 0}
            />
          </div>
        ))}

        {/* Previous Arrow */}
        <button
          onClick={goToPrevious}
          className="focus:ring-rhosyn-red group absolute top-1/2 left-2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 shadow-lg transition-all duration-300 hover:scale-110 hover:bg-white focus:ring-2 focus:ring-offset-2 focus:outline-none md:left-4 md:h-12 md:w-12"
          aria-label="Previous photo"
        >
          <svg
            className="text-text-primary h-5 w-5 transition-transform group-hover:-translate-x-0.5 md:h-6 md:w-6"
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
          className="focus:ring-rhosyn-red group absolute top-1/2 right-2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 shadow-lg transition-all duration-300 hover:scale-110 hover:bg-white focus:ring-2 focus:ring-offset-2 focus:outline-none md:right-4 md:h-12 md:w-12"
          aria-label="Next photo"
        >
          <svg
            className="text-text-primary h-5 w-5 transition-transform group-hover:translate-x-0.5 md:h-6 md:w-6"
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

        {/* Photo Counter */}
        <div className="absolute top-2 right-2 z-20 rounded-full bg-black/50 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm md:text-sm">
          {currentIndex + 1} / {photos.length}
        </div>
      </div>

      {/* Caption */}
      {currentPhoto.caption && (
        <p className="text-text-muted mt-2 text-center text-sm">
          {currentPhoto.caption}
        </p>
      )}

      {/* Dot Indicators */}
      {photos.length > 1 && photos.length <= 10 && (
        <div
          className="mt-4 flex items-center justify-center gap-2"
          role="tablist"
          aria-label="Photo indicators"
        >
          {photos.map((photo, index) => (
            <button
              key={photo.id}
              onClick={() => goToSlide(index)}
              className={`focus:ring-rhosyn-red h-2 w-2 rounded-full transition-all duration-300 focus:ring-2 focus:ring-offset-2 focus:outline-none ${
                index === currentIndex
                  ? "bg-rhosyn-red w-6"
                  : "bg-soft-gray hover:bg-rhosyn-crimson"
              } `}
              role="tab"
              aria-label={`Go to photo ${index + 1}`}
              aria-selected={index === currentIndex}
              aria-controls={`photo-${photo.id}`}
            />
          ))}
        </div>
      )}

      {/* Thumbnail Strip (for many photos) */}
      {photos.length > 10 && (
        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-2">
          {photos.map((photo, index) => (
            <button
              key={photo.id}
              onClick={() => goToSlide(index)}
              className={`focus:ring-rhosyn-red relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg transition-all duration-300 focus:ring-2 focus:outline-none md:h-20 md:w-20 ${
                index === currentIndex
                  ? "ring-rhosyn-red scale-110 ring-2"
                  : "opacity-60 hover:opacity-100"
              } `}
              aria-label={`Go to photo ${index + 1}`}
            >
              <Image
                src={photo.thumbnailUrl || photo.url}
                alt={`Thumbnail ${index + 1}`}
                fill
                className="object-cover"
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
