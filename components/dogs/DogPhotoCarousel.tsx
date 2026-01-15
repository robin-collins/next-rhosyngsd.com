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

'use client'

import React, { useState, useCallback, useRef, useEffect } from 'react'
import Image from 'next/image'
import { DogPhoto } from './DogPhoto'
import type { DogPhotoData } from '@/lib/dog-photos'

interface DogPhotoCarouselProps {
  photos: DogPhotoData[]
  dogName: string
  className?: string
}

export const DogPhotoCarousel: React.FC<DogPhotoCarouselProps> = ({
  photos,
  dogName,
  className = '',
}) => {
  const [currentIndex, setCurrentIndex] = useState(0)
  const touchStartX = useRef<number | null>(null)
  const touchEndX = useRef<number | null>(null)

  // Navigation functions
  const goToPrevious = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + photos.length) % photos.length)
  }, [photos.length])

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % photos.length)
  }, [photos.length])

  const goToSlide = useCallback((index: number) => {
    setCurrentIndex(index)
  }, [])

  // Touch/swipe support
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX
  }

  const handleTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) {
      return
    }

    const swipeDistance = touchStartX.current - touchEndX.current
    const minSwipeDistance = 50

    if (Math.abs(swipeDistance) > minSwipeDistance) {
      if (swipeDistance > 0) {
        goToNext()
      } else {
        goToPrevious()
      }
    }

    touchStartX.current = null
    touchEndX.current = null
  }

  // Keyboard navigation
  useEffect(() => {
    if (photos.length <= 1) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        goToPrevious()
      } else if (e.key === 'ArrowRight') {
        goToNext()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [goToPrevious, goToNext, photos.length])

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
    )
  }

  // Single photo - display without carousel controls
  if (photos.length === 1) {
    const photo = photos[0]
    return (
      <div className={`relative ${className}`}>
        <DogPhoto
          src={photo.carouselUrl || photo.url}
          alt={photo.caption || `Photo of ${dogName}`}
          className="rounded-lg shadow-lg"
          priority
        />
        {photo.caption && (
          <p className="text-sm text-text-muted text-center mt-2">
            {photo.caption}
          </p>
        )}
      </div>
    )
  }

  // Multiple photos - display as carousel
  const currentPhoto = photos[currentIndex]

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
      <div className="relative aspect-[4/3] bg-soft-gray rounded-lg shadow-lg overflow-hidden">
        {photos.map((photo, index) => (
          <div
            key={photo.id}
            className={`
              absolute inset-0 transition-opacity duration-500 ease-in-out
              ${index === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'}
            `}
            aria-hidden={index !== currentIndex}
          >
            <DogPhoto
              src={photo.carouselUrl || photo.url}
              alt={photo.caption || `Photo ${index + 1} of ${dogName}`}
              className="w-full h-full object-cover"
              priority={index === 0}
            />
          </div>
        ))}

        {/* Previous Arrow */}
        <button
          onClick={goToPrevious}
          className="
            absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-20
            w-10 h-10 md:w-12 md:h-12
            flex items-center justify-center
            bg-white/80 hover:bg-white
            rounded-full
            transition-all duration-300
            hover:scale-110
            focus:outline-none focus:ring-2 focus:ring-rhosyn-red focus:ring-offset-2
            shadow-lg
            group
          "
          aria-label="Previous photo"
        >
          <svg
            className="w-5 h-5 md:w-6 md:h-6 text-text-primary transition-transform group-hover:-translate-x-0.5"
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
            absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-20
            w-10 h-10 md:w-12 md:h-12
            flex items-center justify-center
            bg-white/80 hover:bg-white
            rounded-full
            transition-all duration-300
            hover:scale-110
            focus:outline-none focus:ring-2 focus:ring-rhosyn-red focus:ring-offset-2
            shadow-lg
            group
          "
          aria-label="Next photo"
        >
          <svg
            className="w-5 h-5 md:w-6 md:h-6 text-text-primary transition-transform group-hover:translate-x-0.5"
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
        <div
          className="
            absolute top-2 right-2 z-20
            px-3 py-1
            bg-black/50 backdrop-blur-sm
            rounded-full
            text-white text-xs md:text-sm font-medium
          "
        >
          {currentIndex + 1} / {photos.length}
        </div>
      </div>

      {/* Caption */}
      {currentPhoto.caption && (
        <p className="text-sm text-text-muted text-center mt-2">
          {currentPhoto.caption}
        </p>
      )}

      {/* Dot Indicators */}
      {photos.length > 1 && photos.length <= 10 && (
        <div
          className="flex items-center justify-center gap-2 mt-4"
          role="tablist"
          aria-label="Photo indicators"
        >
          {photos.map((photo, index) => (
            <button
              key={photo.id}
              onClick={() => goToSlide(index)}
              className={`
                w-2 h-2 rounded-full
                transition-all duration-300
                focus:outline-none focus:ring-2 focus:ring-rhosyn-red focus:ring-offset-2
                ${
                  index === currentIndex
                    ? 'w-6 bg-rhosyn-red'
                    : 'bg-soft-gray hover:bg-rhosyn-crimson'
                }
              `}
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
        <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-2">
          {photos.map((photo, index) => (
            <button
              key={photo.id}
              onClick={() => goToSlide(index)}
              className={`
                relative flex-shrink-0 w-16 h-16 md:w-20 md:h-20
                rounded-lg overflow-hidden
                transition-all duration-300
                focus:outline-none focus:ring-2 focus:ring-rhosyn-red
                ${
                  index === currentIndex
                    ? 'ring-2 ring-rhosyn-red scale-110'
                    : 'opacity-60 hover:opacity-100'
                }
              `}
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
  )
}
