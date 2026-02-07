"use client";

import { useState, useEffect, useCallback } from "react";
import WatermarkedImage from "@/components/ui/WatermarkedImage";

interface DogCardSlideshowProps {
  srcs: string[];
  alt: string;
  priority?: boolean;
}

export function DogCardSlideshow({
  srcs,
  alt,
  priority = false,
}: DogCardSlideshowProps) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const advance = useCallback(() => {
    setActive((prev) => (prev + 1) % srcs.length);
  }, [srcs.length]);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(advance, 4000);
    return () => clearInterval(id);
  }, [advance, paused]);

  return (
    <div
      className="bg-soft-gray relative aspect-[4/3] w-full overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="flex h-full transition-transform duration-700 ease-in-out"
        style={{ width: `${srcs.length * 100}%`, transform: `translateX(-${active * (100 / srcs.length)}%)` }}
      >
        {srcs.map((src, i) => (
          <div key={src} className="relative h-full" style={{ width: `${100 / srcs.length}%` }}>
            <WatermarkedImage
              src={src}
              alt={`${alt} - photo ${i + 1}`}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
              priority={priority && i === 0}
              blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI0Y1RjBFQiIvPjwvc3ZnPg=="
            />
          </div>
        ))}
      </div>

      {/* Photo indicators */}
      <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-2">
        {srcs.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`View photo ${i + 1}`}
            className={`h-3 w-3 border border-white/70 transition-all duration-300 ${
              i === active
                ? "rotate-45 scale-110 bg-white"
                : "bg-white/25"
            }`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setActive(i);
            }}
          />
        ))}
      </div>
    </div>
  );
}
