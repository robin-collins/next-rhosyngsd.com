'use client';

import Image from 'next/image';
import { useState } from 'react';

interface SlideImageProps {
  imageUrl: string;
  alt: string;
  priority?: boolean;
}

export default function SlideImage({ imageUrl, alt, priority = false }: SlideImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Loading placeholder */}
      {!isLoaded && (
        <div className="absolute inset-0 bg-gsd-charcoal animate-pulse" />
      )}

      {/* Main image with Ken Burns effect */}
      <Image
        src={imageUrl}
        alt={alt}
        fill
        priority={priority}
        quality={90}
        sizes="100vw"
        className={`
          object-cover object-center
          transition-all duration-[20000ms] ease-linear
          ${isLoaded ? 'opacity-70 scale-105' : 'opacity-0 scale-100'}
        `}
        style={{
          animation: isLoaded ? 'kenBurns 20s ease-out infinite alternate' : 'none',
        }}
        onLoad={() => setIsLoaded(true)}
      />

      {/* Dark overlay gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(
            135deg,
            rgba(13, 13, 13, 0.85) 0%,
            rgba(13, 13, 13, 0.6) 40%,
            rgba(139, 0, 0, 0.3) 100%
          )`
        }}
      />

      {/* Pattern overlay */}
      <div
        className="absolute inset-0 opacity-0 animate-[patternFade_2s_ease-out_0.5s_forwards]"
        style={{
          backgroundImage: `
            radial-gradient(circle at 20% 80%, rgba(178, 34, 52, 0.15) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(212, 175, 55, 0.1) 0%, transparent 40%)
          `
        }}
      />

      {/* Ken Burns keyframes - injected as style */}
      <style jsx>{`
        @keyframes kenBurns {
          0% {
            transform: scale(1) translate(0, 0);
          }
          100% {
            transform: scale(1.1) translate(2%, -2%);
          }
        }

        @keyframes patternFade {
          to {
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
