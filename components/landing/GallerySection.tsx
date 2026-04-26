"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { X } from "lucide-react";

interface GalleryImage {
  src: string;
  alt: string;
  caption: string;
}

interface GallerySectionProps {
  images?: GalleryImage[];
}

const defaultImages: GalleryImage[] = [
  {
    src: "/images/photo-1589941013453-ec89f33b5e95.jpeg",
    alt: "German Shepherd champion",
    caption: "Show Champions",
  },
  {
    src: "/images/photo-1612536057832-2ff7ead58194.jpeg",
    alt: "German Shepherd puppies",
    caption: "Our Puppies",
  },
  {
    src: "/images/photo-1553882809-a4f57e59501d.jpeg",
    alt: "German Shepherd at dog show",
    caption: "At the Shows",
  },
  {
    src: "/images/photo-1568572933382-74d440642117.jpeg",
    alt: "German Shepherd portrait",
    caption: "Noble Portraits",
  },
  {
    src: "/images/photo-1587300003388-59208cc962cb.jpeg",
    alt: "German Shepherd outdoors",
    caption: "In the Field",
  },
  {
    src: "/images/photo-1629740067905-bd3f515aa739.jpeg",
    alt: "German Shepherd in motion",
    caption: "Movement & Gait",
  },
  {
    src: "/images/photo-1558929996-da64ba858215.jpeg",
    alt: "German Shepherd family dog",
    caption: "Family Companions",
  },
];

export default function GallerySection({
  images = defaultImages,
}: GallerySectionProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeImage, setActiveImage] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  const openLightbox = (index: number) => {
    previouslyFocusedRef.current = document.activeElement as HTMLElement | null;
    setActiveImage(index);
    setLightboxOpen(true);
  };

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
    setActiveImage(null);
    // Restore focus to the thumbnail that opened the lightbox
    setTimeout(() => {
      previouslyFocusedRef.current?.focus();
    }, 0);
  }, []);

  const getLargeImageSrc = (src: string) => {
    return src;
  };

  const goToPrevious = useCallback(() => {
    if (activeImage === null) return;
    setActiveImage((activeImage - 1 + images.length) % images.length);
  }, [activeImage, images.length]);

  const goToNext = useCallback(() => {
    if (activeImage === null) return;
    setActiveImage((activeImage + 1) % images.length);
  }, [activeImage, images.length]);

  const goToFirst = useCallback(() => {
    setActiveImage(0);
  }, []);

  const goToLast = useCallback(() => {
    setActiveImage(images.length - 1);
  }, [images.length]);

  // Handle keyboard events, focus trap, and restore focus on close
  useEffect(() => {
    if (!lightboxOpen) return;

    const dialog = dialogRef.current;
    if (!dialog) return;

    // Focus the close button when dialog opens
    const focusable = dialog.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    // Focus the close button immediately
    first?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToPrevious();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goToNext();
      } else if (e.key === "Home") {
        e.preventDefault();
        goToFirst();
      } else if (e.key === "End") {
        e.preventDefault();
        goToLast();
      } else if (e.key === "Tab") {
        // Focus trap: cycle through focusable elements
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [lightboxOpen, closeLightbox, goToPrevious, goToNext, goToFirst, goToLast]);

  return (
    <>
      <section id="gallery" className="bg-[#2a2a2a] py-3xl">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="animate-fade-in mb-2xl text-center">
            <div className="mb-4 inline-flex items-center gap-3">
              <div className="h-[2px] w-12 bg-[#d4af37]" />
              <span className="text-sm font-medium tracking-wider text-[#d4af37] uppercase">
                Gallery
              </span>
              <div className="h-[2px] w-12 bg-[#d4af37]" />
            </div>
            <h2 className="mb-4 text-4xl font-bold text-white md:text-5xl">
              50 Years of Champions
            </h2>
          </div>

          {/* Masonry Grid */}
          <div className="grid grid-cols-2 gap-md md:grid-cols-3 xl:grid-cols-4">
            {images.map((image, index) => (
              <div
                key={index}
                className={`group relative aspect-square cursor-pointer overflow-hidden rounded ${index === 0 ? "col-span-2 row-span-2" : ""} `}
                onClick={() => openLightbox(index)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openLightbox(index);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`View larger image: ${image.alt}`}
              >
                {/* Image */}
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes={
                    index === 0
                      ? "(max-width: 768px) 100vw, (max-width: 1280px) 66vw, 50vw"
                      : "(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
                  }
                  className="object-cover transition-transform duration-[600ms] ease-out group-hover:scale-110"
                  unoptimized
                />

                {/* Overlay with Caption */}
                <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/70 via-transparent to-transparent pb-6 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <span className="text-sm font-medium text-white">
                    {image.caption}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxOpen && activeImage !== null && (
        <div
          ref={dialogRef}
          className="animate-fade-in fixed inset-0 z-[2000] flex items-center justify-center bg-black/95"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
          aria-label="Gallery image viewer"
        >
          {/* Close Button */}
          <button
            onClick={closeLightbox}
            className="absolute top-8 right-8 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 transition-colors duration-300 hover:bg-white/20"
            aria-label="Close gallery viewer"
          >
            <X className="h-6 w-6 text-white" aria-hidden="true" />
          </button>

          {/* Large Image */}
          <Image
            src={getLargeImageSrc(images[activeImage]!.src)}
            alt={images[activeImage]!.alt}
            width={1200}
            height={800}
            className="max-h-[90vh] max-w-[90vw] rounded object-contain"
            onClick={(e) => e.stopPropagation()}
            unoptimized
          />
        </div>
      )}
    </>
  );
}
