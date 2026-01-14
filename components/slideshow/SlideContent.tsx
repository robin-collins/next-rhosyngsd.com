'use client';

import Link from 'next/link';

interface SlideContentProps {
  title?: string;
  subtitle?: string;
  cta?: {
    label: string;
    href: string;
  };
  isActive: boolean;
}

export default function SlideContent({ title, subtitle, cta, isActive }: SlideContentProps) {
  if (!title && !subtitle && !cta) {
    return null;
  }

  return (
    <div className="relative z-10 container mx-auto px-lg">
      <div
        className={`
          max-w-4xl
          transition-all duration-1000 ease-elegant
          ${isActive
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-8'
          }
        `}
        style={{
          transitionDelay: isActive ? '300ms' : '0ms'
        }}
      >
        {/* Title with gold shimmer effect */}
        {title && (
          <h1
            className="
              font-display text-h1 font-semibold leading-tight
              text-white mb-md
              transition-all duration-1000 ease-elegant
            "
            style={{
              transitionDelay: isActive ? '500ms' : '0ms'
            }}
          >
            <span
              className="gold-shimmer inline-block"
              style={{
                background: 'linear-gradient(90deg, var(--gold) 0%, var(--gold-light) 50%, var(--gold) 100%)',
                backgroundSize: '200% auto',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                animation: isActive ? 'shimmer 3s linear infinite' : 'none',
              }}
            >
              {title}
            </span>
          </h1>
        )}

        {/* Subtitle */}
        {subtitle && (
          <p
            className="
              font-display text-2xl md:text-3xl lg:text-4xl
              font-normal italic leading-relaxed
              text-gsd-tan mb-xl
              transition-all duration-1000 ease-elegant
            "
            style={{
              transitionDelay: isActive ? '700ms' : '0ms'
            }}
          >
            {subtitle}
          </p>
        )}

        {/* CTA Button */}
        {cta && (
          <div
            className="
              transition-all duration-1000 ease-elegant
            "
            style={{
              transitionDelay: isActive ? '900ms' : '0ms'
            }}
          >
            <Link
              href={cta.href}
              className="
                btn btn-primary
                inline-flex items-center gap-sm
                px-8 py-4
                font-body text-sm font-semibold tracking-wider uppercase
                bg-rhosyn-red text-white rounded-sm
                shadow-md
                transition-all duration-300 ease-smooth
                hover:bg-rhosyn-crimson hover:-translate-y-0.5 hover:shadow-lg
                focus:outline-none focus:ring-2 focus:ring-rhosyn-light focus:ring-offset-2
              "
            >
              {cta.label}
              <svg
                className="w-4 h-4"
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
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
