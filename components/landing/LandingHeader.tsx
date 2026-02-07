"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Loader2,
  X,
  BookOpen,
  Trophy,
  Crown,
  Heart,
  Baby,
  ShieldCheck,
  Mail,
  Send,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

// Landing page navigation - hash anchors for single-page experience
const navLinks: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/#heritage", label: "Our Story", icon: BookOpen },
  { href: "/#achievements", label: "Achievements", icon: Trophy },
  { href: "/#stud-dogs", label: "Stud Dogs", icon: Crown },
  { href: "/#females", label: "Females", icon: Heart },
  { href: "/#puppies", label: "Puppies", icon: Baby },
  { href: "/#health", label: "Health", icon: ShieldCheck },
  { href: "/#contact", label: "Contact", icon: Mail },
];

interface TypeaheadResult {
  id: number;
  name: string;
  sex: "M" | "F" | null;
  date_of_birth: string | null;
}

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
  const [isNavDropdownOpen, setIsNavDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<TypeaheadResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsNavDropdownOpen(false);
      }
      if (
        resultsRef.current &&
        !resultsRef.current.contains(e.target as Node) &&
        e.target !== searchInputRef.current
      ) {
        setShowResults(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced typeahead search
  const handleSearchInput = useCallback((value: string) => {
    setSearchQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (value.trim().length < 2) {
      setSearchResults([]);
      setShowResults(false);
      setIsSearching(false);
      return;
    }
    setIsSearching(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/dogs/search?q=${encodeURIComponent(value.trim())}`,
        );
        if (res.ok) {
          const data = await res.json();
          setSearchResults((data.dogs || []).slice(0, 10));
          setShowResults(true);
        }
      } catch {
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 300);
  }, []);

  const handleResultClick = (dog: TypeaheadResult) => {
    const slug = dog.name.toLowerCase().replace(/\s+/g, "-");
    router.push(`/dogs/${slug}`);
    setShowResults(false);
    setSearchQuery("");
    setSearchResults([]);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setSearchResults([]);
    setShowResults(false);
    searchInputRef.current?.focus();
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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

            {/* Hamburger + Search */}
            <div className="flex flex-1 items-center gap-3 pl-4 sm:gap-4 sm:pl-6">
              {/* Hamburger Menu Button */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsNavDropdownOpen(!isNavDropdownOpen)}
                  className={`flex h-10 w-10 flex-shrink-0 flex-col items-center justify-center gap-[5px] rounded-md transition-colors ${
                    isScrolled
                      ? "hover:bg-black/5"
                      : "hover:bg-white/10"
                  }`}
                  aria-label="Toggle navigation menu"
                  aria-expanded={isNavDropdownOpen}
                >
                  <span
                    className={`block h-[2px] w-5 transition-all duration-300 ${
                      isNavDropdownOpen ? "translate-y-[7px] rotate-45" : ""
                    } ${isScrolled ? "bg-text-primary" : "bg-white"}`}
                  />
                  <span
                    className={`block h-[2px] w-5 transition-all duration-300 ${
                      isNavDropdownOpen ? "opacity-0" : ""
                    } ${isScrolled ? "bg-text-primary" : "bg-white"}`}
                  />
                  <span
                    className={`block h-[2px] w-5 transition-all duration-300 ${
                      isNavDropdownOpen ? "-translate-y-[7px] -rotate-45" : ""
                    } ${isScrolled ? "bg-text-primary" : "bg-white"}`}
                  />
                </button>

                {/* Nav Dropdown — always rendered, animated via CSS */}
                <nav
                  className={`absolute top-full left-0 z-50 mt-2 w-64 origin-top rounded-xl border bg-white transition-all duration-300 ${
                    isNavDropdownOpen
                      ? "pointer-events-auto scale-y-100 opacity-100"
                      : "pointer-events-none scale-y-0 opacity-0"
                  }`}
                  style={{
                    borderColor: isNavDropdownOpen
                      ? "rgba(212, 175, 55, 0.3)"
                      : "rgba(0,0,0,0.08)",
                    boxShadow: isNavDropdownOpen
                      ? "0 20px 60px rgba(0,0,0,0.15), 0 0 0 1px rgba(212,175,55,0.1)"
                      : "none",
                  }}
                  aria-label="Main navigation"
                  aria-hidden={!isNavDropdownOpen}
                >
                  {/* Gold accent bar */}
                  <div
                    className="h-[2px] rounded-t-xl transition-all duration-500"
                    style={{
                      background: isNavDropdownOpen
                        ? "linear-gradient(90deg, var(--rhosyn-red), var(--gold), var(--rhosyn-red))"
                        : "transparent",
                    }}
                  />

                  <ul className="flex list-none flex-col p-2">
                    {navLinks.map((link, i) => {
                      const Icon = link.icon;
                      return (
                        <li key={link.href}>
                          <a
                            href={link.href}
                            onClick={() => setIsNavDropdownOpen(false)}
                            className="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 text-[var(--text-secondary)] hover:bg-[var(--rose-tint)] hover:text-[var(--rhosyn-red)]"
                            style={{
                              transitionDelay: isNavDropdownOpen
                                ? `${i * 30}ms`
                                : "0ms",
                              opacity: isNavDropdownOpen ? 1 : 0,
                              transform: isNavDropdownOpen
                                ? "translateY(0)"
                                : "translateY(-8px)",
                              transition:
                                "opacity 0.25s ease, transform 0.25s ease, background-color 0.2s, color 0.2s",
                            }}
                          >
                            <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md bg-[var(--soft-gray)] transition-all duration-200 group-hover:bg-[var(--rhosyn-red)] group-hover:text-white">
                              <Icon className="h-4 w-4" />
                            </span>
                            {link.label}
                          </a>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Inquire Now CTA */}
                  <div className="border-t border-[rgba(0,0,0,0.06)] p-2">
                    <a
                      href="mailto:stephen@rhosyngsd.com?subject=Puppy%20Inquiry%20-%20Rhosyn%20German%20Shepherds"
                      onClick={() => setIsNavDropdownOpen(false)}
                      className="group flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold text-white transition-all duration-300 hover:translate-y-[-1px]"
                      style={{
                        background:
                          "linear-gradient(135deg, var(--rhosyn-red), var(--rhosyn-crimson))",
                        boxShadow:
                          "0 2px 8px rgba(178, 34, 52, 0.3)",
                      }}
                    >
                      <Send className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                      Inquire Now
                    </a>
                  </div>
                </nav>
              </div>

              {/* Search Input */}
              <div className="relative flex-1">
                <div className="relative">
                  <div className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 sm:left-4">
                    {isSearching ? (
                      <Loader2
                        className={`h-5 w-5 animate-spin ${isScrolled ? "text-gray-400" : "text-white/50"}`}
                      />
                    ) : (
                      <Search
                        className={`h-5 w-5 ${isScrolled ? "text-gray-400" : "text-white/50"}`}
                      />
                    )}
                  </div>
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => handleSearchInput(e.target.value)}
                    onFocus={() => {
                      if (searchResults.length > 0) setShowResults(true);
                    }}
                    placeholder="Search dogs by name..."
                    className={`w-full rounded-lg py-2.5 pr-10 pl-10 text-sm transition-all duration-300 sm:py-3 sm:pl-11 sm:text-base ${
                      isScrolled
                        ? "border border-gray-300 bg-white text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:ring-2 focus:ring-red-500"
                        : "border border-white/20 bg-white/10 text-white placeholder:text-white/50 focus:border-transparent focus:bg-white/15 focus:ring-2 focus:ring-gold"
                    } focus:outline-none`}
                    aria-label="Search dogs by name"
                    autoComplete="off"
                  />
                  {searchQuery && (
                    <button
                      onClick={handleClearSearch}
                      className={`absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-0.5 transition-colors ${
                        isScrolled
                          ? "text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                          : "text-white/50 hover:bg-white/10 hover:text-white"
                      }`}
                      aria-label="Clear search"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Typeahead Results Dropdown */}
                {showResults && searchResults.length > 0 && (
                  <div
                    ref={resultsRef}
                    className="absolute top-full right-0 left-0 z-50 mt-2 max-h-[420px] overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-xl"
                  >
                    <div className="divide-y divide-gray-100">
                      {searchResults.map((dog) => (
                        <button
                          key={dog.id}
                          onClick={() => handleResultClick(dog)}
                          className="w-full px-4 py-3 text-left transition-colors hover:bg-rose-50 focus:bg-rose-50 focus:outline-none"
                        >
                          <div className="flex items-center gap-2">
                            <span className="truncate font-medium text-gray-900">
                              {dog.name}
                            </span>
                            {dog.sex && (
                              <span
                                className={`flex-shrink-0 rounded px-1.5 py-0.5 text-xs font-medium ${
                                  dog.sex === "M"
                                    ? "bg-blue-100 text-blue-700"
                                    : "bg-pink-100 text-pink-700"
                                }`}
                              >
                                {dog.sex === "M" ? "Male" : "Female"}
                              </span>
                            )}
                          </div>
                          {dog.date_of_birth && (
                            <p className="mt-0.5 text-xs text-gray-500">
                              Born:{" "}
                              {new Date(dog.date_of_birth).toLocaleDateString(
                                "en-GB",
                                { year: "numeric", month: "short", day: "numeric" },
                              )}
                            </p>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* No results message */}
                {showResults &&
                  searchResults.length === 0 &&
                  searchQuery.trim().length >= 2 &&
                  !isSearching && (
                    <div className="absolute top-full right-0 left-0 z-50 mt-2 rounded-lg border border-gray-200 bg-white p-4 text-center shadow-xl">
                      <p className="text-sm text-gray-500">
                        No dogs found matching &ldquo;{searchQuery}&rdquo;
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        Try a different name or spelling
                      </p>
                    </div>
                  )}
              </div>
            </div>
          </div>
        </div>
      </header>

    </>
  );
}
