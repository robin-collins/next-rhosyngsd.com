"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import LandingMobileNav from "./LandingMobileNav";

// Landing page navigation - hash anchors for single-page experience
const navLinks = [
  { href: "#heritage", label: "Our Story" },
  { href: "#achievements", label: "Achievements" },
  { href: "#our-dogs", label: "Our Dogs" },
  { href: "#puppies", label: "Puppies" },
  { href: "#health", label: "Health" },
  { href: "#gallery", label: "Gallery" },
  { href: "#contact", label: "Contact" },
];

// Rose-paw logo SVG component
function RosePawLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 50 50"
      className={className}
      aria-hidden="true"
    >
      {/* Rose petals */}
      <ellipse cx="25" cy="18" rx="8" ry="10" fill="currentColor" opacity="0.9" />
      <ellipse cx="17" cy="22" rx="7" ry="9" fill="currentColor" opacity="0.85" transform="rotate(-30 17 22)" />
      <ellipse cx="33" cy="22" rx="7" ry="9" fill="currentColor" opacity="0.85" transform="rotate(30 33 22)" />
      <ellipse cx="15" cy="30" rx="6" ry="8" fill="currentColor" opacity="0.8" transform="rotate(-50 15 30)" />
      <ellipse cx="35" cy="30" rx="6" ry="8" fill="currentColor" opacity="0.8" transform="rotate(50 35 30)" />
      {/* Center */}
      <circle cx="25" cy="26" r="5" fill="currentColor" />
      {/* Paw pad hint at bottom */}
      <ellipse cx="25" cy="42" rx="4" ry="3" fill="currentColor" opacity="0.7" />
      <circle cx="18" cy="38" r="2.5" fill="currentColor" opacity="0.6" />
      <circle cx="32" cy="38" r="2.5" fill="currentColor" opacity="0.6" />
    </svg>
  );
}

export default function LandingHeader() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  return (
    <>
      <header
        className={`header fixed top-0 left-0 right-0 z-50 transition-all duration-400 ${
          isScrolled ? "header--scrolled" : ""
        }`}
        style={{
          padding: isScrolled ? "var(--space-sm) 0" : "var(--space-md) 0",
          background: isScrolled ? "rgba(253, 245, 230, 0.98)" : "transparent",
          backdropFilter: isScrolled ? "blur(20px)" : "none",
          boxShadow: isScrolled ? "var(--shadow-sm)" : "none",
        }}
      >
        <div className="container mx-auto px-lg">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link
              href="/"
              className="group flex items-center gap-md"
              aria-label="Rhosyn German Shepherds - Home"
            >
              <RosePawLogo className="h-[50px] w-[50px] text-rhosyn-red transition-transform duration-400 group-hover:rotate-[10deg] group-hover:scale-105" />
              <div className="flex flex-col">
                <span className="font-display text-2xl font-semibold leading-tight text-text-primary">
                  Rhosyn
                </span>
                <span className="text-[0.65rem] font-medium tracking-[0.15em] uppercase text-text-muted">
                  German Shepherds
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="nav hidden lg:flex items-center gap-xl" aria-label="Main navigation">
              <ul className="flex items-center gap-lg list-none">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="nav__link relative text-[0.8rem] font-medium tracking-[0.05em] uppercase text-text-secondary py-xs transition-colors hover:text-rhosyn-red"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Inquire CTA - Desktop */}
            <a
              href="mailto:stephen@rhosyngsd.com?subject=Puppy%20Inquiry%20-%20Rhosyn%20German%20Shepherds"
              className="btn btn-primary hidden lg:inline-flex"
            >
              Inquire Now
            </a>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`mobile-menu-toggle flex flex-col gap-[5px] w-[30px] p-sm cursor-pointer lg:hidden ${
                isMobileMenuOpen ? "active" : ""
              }`}
              aria-label="Toggle mobile menu"
              aria-expanded={isMobileMenuOpen}
            >
              <span className="block w-full h-[2px] bg-text-primary transition-all duration-300" />
              <span className="block w-full h-[2px] bg-text-primary transition-all duration-300" />
              <span className="block w-full h-[2px] bg-text-primary transition-all duration-300" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation */}
      <LandingMobileNav
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        navLinks={navLinks}
      />
    </>
  );
}
