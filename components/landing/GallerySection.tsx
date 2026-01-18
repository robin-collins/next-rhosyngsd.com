"use client";

import { useState, useEffect, useCallback } from "react";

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
    src: "https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?w=600&q=80",
    alt: "German Shepherd champion",
    caption: "Show Champions",
  },
  {
    src: "https://images.unsplash.com/photo-1612536057832-2ff7ead58194?w=400&q=80",
    alt: "German Shepherd puppies",
    caption: "Our Puppies",
  },
  {
    src: "https://images.unsplash.com/photo-1553882809-a4f57e59501d?w=400&q=80",
    alt: "German Shepherd at dog show",
    caption: "At the Shows",
  },
  {
    src: "https://images.unsplash.com/photo-1568572933382-74d440642117?w=400&q=80",
    alt: "German Shepherd portrait",
    caption: "Noble Portraits",
  },
  {
    src: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&q=80",
    alt: "German Shepherd outdoors",
    caption: "In the Field",
  },
  {
    src: "https://images.unsplash.com/photo-1629740067905-bd3f515aa739?w=400&q=80",
    alt: "German Shepherd in motion",
    caption: "Movement & Gait",
  },
  {
    src: "https://images.unsplash.com/photo-1558929996-da64ba858215?w=400&q=80",
    alt: "German Shepherd family dog",
    caption: "Family Companions",
  },
];

export default function GallerySection({ images = defaultImages }: GallerySectionProps) {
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
      <section id="gallery" className="py-24 bg-[#2a2a2a]">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-16 animate-fade-in">
            <div className="inline-flex items-center gap-3 mb-4">
              <div className="w-12 h-[2px] bg-[#d4af37]" />
              <span className="text-[#d4af37] text-sm font-medium uppercase tracking-wider">
                Gallery
              </span>
              <div className="w-12 h-[2px] bg-[#d4af37]" />
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              50 Years of Champions
            </h2>
          </div>

          {/* Masonry Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {images.map((image, index) => (
              <div
                key={index}
                className={`
                  relative overflow-hidden rounded cursor-pointer
                  aspect-square group
                  ${index === 0 ? "col-span-2 row-span-2" : ""}
                `}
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
                <img
                  src={image.src}
                  alt={image.alt}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-[600ms] ease-out group-hover:scale-110"
                />

                {/* Overlay with Caption */}
                <div
                  className="
                    absolute inset-0
                    bg-gradient-to-t from-black/70 via-transparent to-transparent
                    opacity-0 group-hover:opacity-100
                    transition-opacity duration-300
                    flex items-end justify-center pb-6
                  "
                >
                  <span className="text-white text-sm font-medium">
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
          className="
            fixed inset-0 z-[2000]
            bg-black/95
            flex items-center justify-center
            animate-fade-in
          "
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
          aria-label="Image lightbox"
        >
          {/* Close Button */}
          <button
            onClick={closeLightbox}
            className="
              absolute top-8 right-8
              w-12 h-12
              bg-white/10 hover:bg-white/20
              rounded-full
              flex items-center justify-center
              transition-colors duration-300
              z-10
            "
            aria-label="Close lightbox"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-6 h-6 text-white"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>

          {/* Large Image */}
          <img
            src={getLargeImageSrc(images[activeImage].src)}
            alt={images[activeImage].alt}
            className="max-w-[90vw] max-h-[90vh] object-contain rounded"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
