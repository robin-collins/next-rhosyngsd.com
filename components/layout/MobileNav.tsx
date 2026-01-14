'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { X, Search, Phone } from 'lucide-react';
import { SearchModal } from '@/components/search';
import { CONTACT_INFO } from '@/lib/contact';

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  navLinks: Array<{ href: string; label: string }>;
}

export default function MobileNav({ isOpen, onClose, navLinks }: MobileNavProps) {
  const [showSearchModal, setShowSearchModal] = useState(false);

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isOpen, onClose]);

  const handleSearchClick = () => {
    setShowSearchModal(true);
    onClose();
  };

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black/50 z-50 transition-opacity duration-300 lg:hidden ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-in Panel */}
      <div
        className={`fixed top-0 right-0 bottom-0 w-full max-w-sm bg-gsd-charcoal dark-section z-50 transform transition-transform duration-300 ease-smooth lg:hidden ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{
          boxShadow: 'var(--shadow-xl)',
        }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 text-text-on-dark hover:text-gold transition-colors"
          aria-label="Close menu"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Logo */}
        <div className="px-8 py-8 border-b border-white/10">
          <Link
            href="/"
            className="flex items-center gap-3"
            onClick={onClose}
          >
            <div className="w-12 h-12 bg-rhosyn-red rounded-sm flex items-center justify-center">
              <span className="text-white font-display font-bold text-2xl">R</span>
            </div>
            <div className="flex flex-col">
              <span className="font-display text-xl font-semibold text-white leading-tight">
                Rhosyn
              </span>
              <span className="font-body text-xs text-text-on-dark/70 uppercase tracking-wider">
                German Shepherds
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="px-8 py-8 flex flex-col gap-2">
          {/* Search Button */}
          <button
            onClick={handleSearchClick}
            className="font-display text-2xl font-medium text-white hover:text-gold transition-colors py-3 border-b border-white/5 flex items-center gap-3"
            style={{
              animation: isOpen ? 'fadeInRight 0.3s ease-out 0s forwards' : 'none',
              opacity: isOpen ? 1 : 0,
            }}
          >
            <Search className="w-6 h-6" />
            <span>Search</span>
          </button>

          {navLinks.map((link, index) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={onClose}
              className="font-display text-2xl font-medium text-white hover:text-gold transition-colors py-3 border-b border-white/5"
              style={{
                animation: isOpen
                  ? `fadeInRight 0.3s ease-out ${(index + 1) * 0.05}s forwards`
                  : 'none',
                opacity: isOpen ? 1 : 0,
              }}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Prominent Call Button */}
        <div className="absolute bottom-8 left-8 right-8">
          <a
            href={CONTACT_INFO.phone.href}
            className="flex items-center justify-center gap-3 w-full py-5 px-6 bg-rhosyn-red text-white rounded-md hover:bg-rhosyn-red-dark transition-all duration-200 shadow-lg hover:shadow-xl group"
            style={{
              minHeight: '64px', // Large touch target for mobile
            }}
          >
            <Phone className="w-6 h-6 group-hover:scale-110 group-hover:animate-pulse transition-transform" />
            <div className="flex flex-col items-start">
              <span className="font-body text-xs text-white/70 uppercase tracking-wider">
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
