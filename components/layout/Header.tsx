"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, Phone } from "lucide-react";
import MobileNav from "./MobileNav";
import { SearchBar, SearchResults } from "@/components/search";
import { CONTACT_INFO } from "@/lib/contact";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/dogs", label: "Our Dogs" },
  { href: "/pedigree", label: "Pedigree" },
  { href: "/encyclopedia", label: "Encyclopedia" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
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
        className={`fixed top-0 right-0 left-0 z-40 transition-all duration-300 ${
          isScrolled ? "bg-white shadow-sm" : "bg-white/95 backdrop-blur-sm"
        }`}
      >
        <div className="px-lg container mx-auto">
          <div className="flex h-20 items-center justify-between lg:h-24">
            {/* Logo */}
            <Link href="/" className="group flex items-center gap-3">
              <div className="bg-rhosyn-red flex h-12 w-12 items-center justify-center rounded-sm transition-transform group-hover:scale-105 lg:h-14 lg:w-14">
                <span className="font-display text-2xl font-bold text-white lg:text-3xl">
                  R
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-display text-text-primary text-xl leading-tight font-semibold lg:text-2xl">
                  Rhosyn
                </span>
                <span className="font-body text-text-muted text-xs tracking-wider uppercase lg:text-sm">
                  German Shepherds
                </span>
              </div>
            </Link>

            {/* Search Bar - Desktop */}
            <div className="relative mx-8 hidden max-w-md flex-1 lg:block">
              <SearchBar
                onResultsOpen={() => setShowSearchResults(true)}
                onResultsClose={() => setShowSearchResults(false)}
              />
              <SearchResults
                isOpen={showSearchResults}
                onClose={() => setShowSearchResults(false)}
              />
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden items-center gap-8 lg:flex">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="font-body text-text-secondary hover:text-rhosyn-red text-sm font-medium tracking-wide uppercase transition-colors duration-200"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Phone Number - Desktop Only */}
            <a
              href={CONTACT_INFO.phone.href}
              className="bg-rhosyn-red hover:bg-rhosyn-red-dark font-body group ml-6 hidden items-center gap-2 rounded-sm px-4 py-2 text-sm font-medium text-white transition-all duration-200 lg:flex"
            >
              <Phone className="h-4 w-4 group-hover:animate-pulse" />
              <span>{CONTACT_INFO.phone.display}</span>
            </a>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-text-primary hover:text-rhosyn-red p-2 transition-colors lg:hidden"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Spacer to prevent content from going under fixed header */}
      <div className="h-20 lg:h-24" />

      {/* Mobile Navigation */}
      <MobileNav
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        navLinks={navLinks}
      />
    </>
  );
}
