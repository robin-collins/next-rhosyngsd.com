'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, Phone } from 'lucide-react';
import MobileNav from './MobileNav';
import { SearchBar, SearchResults } from '@/components/search';
import { CONTACT_INFO } from '@/lib/contact';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/dogs', label: 'Our Dogs' },
  { href: '/pedigree', label: 'Pedigree' },
  { href: '/encyclopedia', label: 'Encyclopedia' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-white shadow-sm'
            : 'bg-white/95 backdrop-blur-sm'
        }`}
      >
        <div className="container mx-auto px-lg">
          <div className="flex items-center justify-between h-20 lg:h-24">
            {/* Logo */}
            <Link
              href="/"
              className="flex items-center gap-3 group"
            >
              <div className="w-12 h-12 lg:w-14 lg:h-14 bg-rhosyn-red rounded-sm flex items-center justify-center transition-transform group-hover:scale-105">
                <span className="text-white font-display font-bold text-2xl lg:text-3xl">R</span>
              </div>
              <div className="flex flex-col">
                <span className="font-display text-xl lg:text-2xl font-semibold text-text-primary leading-tight">
                  Rhosyn
                </span>
                <span className="font-body text-xs lg:text-sm text-text-muted uppercase tracking-wider">
                  German Shepherds
                </span>
              </div>
            </Link>

            {/* Search Bar - Desktop */}
            <div className="hidden lg:block flex-1 max-w-md mx-8 relative">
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
            <nav className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="font-body text-sm font-medium text-text-secondary hover:text-rhosyn-red transition-colors duration-200 uppercase tracking-wide"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Phone Number - Desktop Only */}
            <a
              href={CONTACT_INFO.phone.href}
              className="hidden lg:flex items-center gap-2 px-4 py-2 bg-rhosyn-red text-white rounded-sm hover:bg-rhosyn-red-dark transition-all duration-200 font-body text-sm font-medium group ml-6"
            >
              <Phone className="w-4 h-4 group-hover:animate-pulse" />
              <span>{CONTACT_INFO.phone.display}</span>
            </a>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-text-primary hover:text-rhosyn-red transition-colors"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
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
