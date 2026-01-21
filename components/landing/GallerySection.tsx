"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";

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
    src: "/images/photo-1589941013453-ec89f33b5e95?w=600&q=80",
    alt: "German Shepherd champion",
    caption: "Show Champions",
  },
  {
    src: "/images/photo-1612536057832-2ff7ead58194?w=400&q=80",
    alt: "German Shepherd puppies",
    caption: "Our Puppies",
  },
  {
    src: "/images/photo-1553882809-a4f57e59501d?w=400&q=80",
    alt: "German Shepherd at dog show",
    caption: "At the Shows",
  },
  {
    src: "/images/photo-1568572933382-74d440642117?w=400&q=80",
    alt: "German Shepherd portrait",
    caption: "Noble Portraits",
  },
  {
    src: "/images/photo-1587300003388-59208cc962cb?w=400&q=80",
    alt: "German Shepherd outdoors",
    caption: "In the Field",
  },
  {
    src: "/images/photo-1629740067905-bd3f515aa739?w=400&q=80",
    alt: "German Shepherd in motion",
    caption: "Movement & Gait",
  },
  {
    src: "/images/photo-1558929996-da64ba858215?w=400&q=80",
    alt: "German Shepherd family dog",
    caption: "Family Companions",
  },
];

export default function GallerySection({
  images = defaultImages,
}: GallerySectionProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeImage, setActiveImage] = useState<number | null>(null);

  const openLightbox = (index: number) => {
    setActiveImage(index);
    setLightboxOpen(true);
  };

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
    setActiveImage(null);
  }, []);

  const getLargeImageSrc = (src: string) => {
    return src.replace("w=400", "w=1200").replace("w=600", "w=1200");
  };

  // Handle keyboard events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && lightboxOpen) {
        closeLightbox();
      }
    };

    if (lightboxOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [lightboxOpen, closeLightbox]);

  return (
    <>
      <section id="gallery" className="bg-[#2a2a2a] py-24">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="animate-fade-in mb-16 text-center">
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
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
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
          className="animate-fade-in fixed inset-0 z-[2000] flex items-center justify-center bg-black/95"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
          aria-label="Image lightbox"
        >
          {/* Close Button */}
          <button
            onClick={closeLightbox}
            className="absolute top-8 right-8 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 transition-colors duration-300 hover:bg-white/20"
            aria-label="Close lightbox"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="h-6 w-6 text-white"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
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
