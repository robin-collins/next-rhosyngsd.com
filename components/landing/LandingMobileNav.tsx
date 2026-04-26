"use client";

import { useEffect, useRef } from "react";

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
  const drawerRef = useRef<HTMLElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  // Close on escape key + Focus trap
  useEffect(() => {
    if (!isOpen) return undefined;

    // Save the element that opened the drawer for focus restoration
    returnFocusRef.current = document.activeElement as HTMLElement;

    // Lock body scroll
    document.body.style.overflow = "hidden";

    // Focus first interactive element in drawer
    const firstLink = drawerRef.current?.querySelector<HTMLAnchorElement>(
      'a[href], button:not([disabled])'
    );
    firstLink?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }

      // Focus trap: Tab cycling
      if (e.key === "Tab") {
        const focusableElements = drawerRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])'
        );
        if (!focusableElements || focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (!firstElement || !lastElement) return;

        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";

      // Restore focus to toggle button
      returnFocusRef.current?.focus();
    };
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
        ref={drawerRef}
        id="mobile-nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        className={`mobile-nav bg-cream p-3xl px-lg fixed top-0 z-50 h-screen w-full max-w-[400px] transition-all duration-400 lg:hidden ${
          isOpen ? "active right-0" : "-right-full"
        }`}
        style={{
          boxShadow: "var(--shadow-xl)",
        }}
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
