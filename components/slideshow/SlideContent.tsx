"use client";

import Link from "next/link";

interface SlideContentProps {
  title?: string;
  subtitle?: string;
  cta?: {
    label: string;
    href: string;
  };
  isActive: boolean;
}

export default function SlideContent({
  title,
  subtitle,
  cta,
  isActive,
}: SlideContentProps) {
  if (!title && !subtitle && !cta) {
    return null;
  }

  return (
    <div className="px-lg relative z-10 container mx-auto">
      <div
        className={`ease-elegant max-w-4xl transition-all duration-1000 ${isActive ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"} `}
        style={{
          transitionDelay: isActive ? "300ms" : "0ms",
        }}
      >
        {/* Title with gold shimmer effect */}
        {title && (
          <h1
            className="font-display text-h1 mb-md ease-elegant leading-tight font-semibold text-white transition-all duration-1000"
            style={{
              transitionDelay: isActive ? "500ms" : "0ms",
            }}
          >
            <span
              className="gold-shimmer inline-block"
              style={{
                background:
                  "linear-gradient(90deg, var(--gold) 0%, var(--gold-light) 50%, var(--gold) 100%)",
                backgroundSize: "200% auto",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                animation: isActive ? "shimmer 3s linear infinite" : "none",
              }}
            >
              {title}
            </span>
          </h1>
        )}

        {/* Subtitle */}
        {subtitle && (
          <p
            className="font-display text-gsd-tan mb-xl ease-elegant text-2xl leading-relaxed font-normal italic transition-all duration-1000 md:text-3xl lg:text-4xl"
            style={{
              transitionDelay: isActive ? "700ms" : "0ms",
            }}
          >
            {subtitle}
          </p>
        )}

        {/* CTA Button */}
        {cta && (
          <div
            className="ease-elegant transition-all duration-1000"
            style={{
              transitionDelay: isActive ? "900ms" : "0ms",
            }}
          >
            <Link
              href={cta.href}
              className="btn btn-primary gap-sm font-body bg-rhosyn-red ease-smooth hover:bg-rhosyn-crimson focus:ring-rhosyn-light inline-flex items-center rounded-sm px-8 py-4 text-sm font-semibold tracking-wider text-white uppercase shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg focus:ring-2 focus:ring-offset-2 focus:outline-none"
            >
              {cta.label}
              <svg
                className="h-4 w-4"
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
