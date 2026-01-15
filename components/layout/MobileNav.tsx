"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X, Search, Phone } from "lucide-react";
import { SearchModal } from "@/components/search";
import { CONTACT_INFO } from "@/lib/contact";

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  navLinks: Array<{ href: string; label: string }>;
}

export default function MobileNav({
  isOpen,
  onClose,
  navLinks,
}: MobileNavProps) {
  const [showSearchModal, setShowSearchModal] = useState(false);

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

  const handleSearchClick = () => {
    setShowSearchModal(true);
    onClose();
  };

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-50 bg-black/50 transition-opacity duration-300 lg:hidden ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-in Panel */}
      <div
        className={`bg-gsd-charcoal dark-section ease-smooth fixed top-0 right-0 bottom-0 z-50 w-full max-w-sm transform transition-transform duration-300 lg:hidden ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
        style={{
          boxShadow: "var(--shadow-xl)",
        }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="text-text-on-dark hover:text-gold absolute top-6 right-6 p-2 transition-colors"
          aria-label="Close menu"
        >
          <X className="h-6 w-6" />
        </button>

        {/* Logo */}
        <div className="border-b border-white/10 px-8 py-8">
          <Link href="/" className="flex items-center gap-3" onClick={onClose}>
            <div className="bg-rhosyn-red flex h-12 w-12 items-center justify-center rounded-sm">
              <span className="font-display text-2xl font-bold text-white">
                R
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-display text-xl leading-tight font-semibold text-white">
                Rhosyn
              </span>
              <span className="font-body text-text-on-dark/70 text-xs tracking-wider uppercase">
                German Shepherds
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-2 px-8 py-8">
          {/* Search Button */}
          <button
            onClick={handleSearchClick}
            className="font-display hover:text-gold flex items-center gap-3 border-b border-white/5 py-3 text-2xl font-medium text-white transition-colors"
            style={{
              animation: isOpen
                ? "fadeInRight 0.3s ease-out 0s forwards"
                : "none",
              opacity: isOpen ? 1 : 0,
            }}
          >
            <Search className="h-6 w-6" />
            <span>Search</span>
          </button>

          {navLinks.map((link, index) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={onClose}
              className="font-display hover:text-gold border-b border-white/5 py-3 text-2xl font-medium text-white transition-colors"
              style={{
                animation: isOpen
                  ? `fadeInRight 0.3s ease-out ${(index + 1) * 0.05}s forwards`
                  : "none",
                opacity: isOpen ? 1 : 0,
              }}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Prominent Call Button */}
        <div className="absolute right-8 bottom-8 left-8">
          <a
            href={CONTACT_INFO.phone.href}
            className="bg-rhosyn-red hover:bg-rhosyn-red-dark group flex w-full items-center justify-center gap-3 rounded-md px-6 py-5 text-white shadow-lg transition-all duration-200 hover:shadow-xl"
            style={{
              minHeight: "64px", // Large touch target for mobile
            }}
          >
            <Phone className="h-6 w-6 transition-transform group-hover:scale-110 group-hover:animate-pulse" />
            <div className="flex flex-col items-start">
              <span className="font-body text-xs tracking-wider text-white/70 uppercase">
                Call Us Now
              </span>
              <span className="font-display text-lg font-semibold">
                {CONTACT_INFO.phone.display}
              </span>
            </div>
          </a>
        </div>
      </div>

      {/* Search Modal */}
      <SearchModal
        isOpen={showSearchModal}
        onClose={() => setShowSearchModal(false)}
      />
    </>
  );
}
