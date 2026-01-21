"use client";

import { useEffect } from "react";

interface LandingMobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  navLinks: Array<{ href: string; label: string }>;
}

export default function LandingMobileNav({
  isOpen,
  onClose,
  navLinks,
}: LandingMobileNavProps) {
  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      return () => document.removeEventListener("keydown", handleEscape);
    }
    return undefined;
  }, [isOpen, onClose]);

  return (
    <>
      {/* Overlay */}
      <div
        className={`mobile-nav__overlay fixed inset-0 z-40 bg-black/50 transition-all duration-400 lg:hidden ${
          isOpen ? "active visible opacity-100" : "invisible opacity-0"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-in Panel */}
      <nav
        className={`mobile-nav bg-cream p-3xl px-lg fixed top-0 z-50 h-screen w-full max-w-[400px] transition-all duration-400 lg:hidden ${
          isOpen ? "active right-0" : "-right-full"
        }`}
        style={{
          boxShadow: "var(--shadow-xl)",
        }}
        aria-label="Mobile navigation"
      >
        <ul className="mobile-nav__list gap-lg flex list-none flex-col">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={onClose}
                className="mobile-nav__link font-display text-text-primary py-sm hover:text-rhosyn-red block border-b border-black/10 text-2xl transition-colors"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* CTA Button */}
        <a
          href="mailto:stephen@rhosyngsd.com?subject=Puppy%20Inquiry%20-%20Rhosyn%20German%20Shepherds"
          className="btn btn-primary mt-xl w-full"
        >
          Inquire About Puppies
        </a>
      </nav>
    </>
  );
}
