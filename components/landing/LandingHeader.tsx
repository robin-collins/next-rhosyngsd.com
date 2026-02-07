"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import LandingMobileNav from "./LandingMobileNav";

// Landing page navigation - hash anchors for single-page experience
const navLinks = [
  { href: "/#heritage", label: "Our Story" },
  { href: "/#achievements", label: "Achievements" },
  { href: "/#stud-dogs", label: "Stud Dogs" },
  { href: "/#females", label: "Females" },
  { href: "/#puppies", label: "Puppies" },
  { href: "/#health", label: "Health" },
  { href: "/#contact", label: "Contact" },
];

// Rose-paw logo SVG component
function RosePawLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 50 50" className={className} aria-hidden="true">
      {/* Rose petals */}
      <ellipse
        cx="25"
        cy="18"
        rx="8"
        ry="10"
        fill="currentColor"
        opacity="0.9"
      />
      <ellipse
        cx="17"
        cy="22"
        rx="7"
        ry="9"
        fill="currentColor"
        opacity="0.85"
        transform="rotate(-30 17 22)"
      />
      <ellipse
        cx="33"
        cy="22"
        rx="7"
        ry="9"
        fill="currentColor"
        opacity="0.85"
        transform="rotate(30 33 22)"
      />
      <ellipse
        cx="15"
        cy="30"
        rx="6"
        ry="8"
        fill="currentColor"
        opacity="0.8"
        transform="rotate(-50 15 30)"
      />
      <ellipse
        cx="35"
        cy="30"
        rx="6"
        ry="8"
        fill="currentColor"
        opacity="0.8"
        transform="rotate(50 35 30)"
      />
      {/* Center */}
      <circle cx="25" cy="26" r="5" fill="currentColor" />
      {/* Paw pad hint at bottom */}
      <ellipse
        cx="25"
        cy="42"
        rx="4"
        ry="3"
        fill="currentColor"
        opacity="0.7"
      />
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
        className={`header fixed top-0 right-0 left-0 z-50 transition-all duration-400 ${
          isScrolled ? "header--scrolled" : "header--dark"
        }`}
        style={{
          padding: isScrolled ? "var(--space-sm) 0" : "var(--space-md) 0",
          background: isScrolled
            ? "rgba(253, 245, 230, 0.98)"
            : "rgba(13, 13, 13, 0.95)",
          backdropFilter: "blur(20px)",
          boxShadow: isScrolled ? "var(--shadow-sm)" : "none",
        }}
      >
        <div className="px-lg container mx-auto">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link
              href="/"
              className="group gap-md flex items-center"
              aria-label="Rhosyn German Shepherds - Home"
            >
              <RosePawLogo
                className={`h-[50px] w-[50px] transition-all duration-400 group-hover:scale-105 group-hover:rotate-[10deg] ${
                  isScrolled ? "text-rhosyn-red" : "text-gold"
                }`}
              />
              <div className="flex flex-col">
                <span
                  className={`font-display text-2xl leading-tight font-semibold transition-colors duration-400 ${
                    isScrolled ? "text-text-primary" : "text-white"
                  }`}
                >
                  Rhosyn
                </span>
                <span
                  className={`text-[0.65rem] font-medium tracking-[0.15em] uppercase transition-colors duration-400 ${
                    isScrolled ? "text-text-muted" : "text-white/70"
                  }`}
                >
                  German Shepherds
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav
              className="nav gap-xl hidden items-center lg:flex"
              aria-label="Main navigation"
            >
              <ul className="gap-lg flex list-none items-center">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className={`nav__link py-xs relative text-[0.8rem] font-medium tracking-[0.05em] uppercase transition-colors ${
                        isScrolled
                          ? "text-text-secondary hover:text-rhosyn-red"
                          : "text-white/80 hover:text-gold"
                      }`}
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
              className={`mobile-menu-toggle p-sm flex w-[30px] cursor-pointer flex-col gap-[5px] lg:hidden ${
                isMobileMenuOpen ? "active" : ""
              }`}
              aria-label="Toggle mobile menu"
              aria-expanded={isMobileMenuOpen}
            >
              <span
                className={`block h-[2px] w-full transition-all duration-300 ${
                  isScrolled ? "bg-text-primary" : "bg-white"
                }`}
              />
              <span
                className={`block h-[2px] w-full transition-all duration-300 ${
                  isScrolled ? "bg-text-primary" : "bg-white"
                }`}
              />
              <span
                className={`block h-[2px] w-full transition-all duration-300 ${
                  isScrolled ? "bg-text-primary" : "bg-white"
                }`}
              />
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
