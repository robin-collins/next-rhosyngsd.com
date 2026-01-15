"use client";

import { useState } from "react";
import Link from "next/link";
import { Facebook, Instagram, Mail, Phone, MapPin, Send } from "lucide-react";
import { CONTACT_INFO } from "@/lib/contact";

const quickLinks = [
  { href: "/dogs", label: "Our Dogs" },
  { href: "/pedigree", label: "Pedigree Database" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/faq", label: "FAQ" },
  { href: "/legal/privacy", label: "Privacy Policy" },
];

const socialLinks = [
  { href: CONTACT_INFO.social.facebook, icon: Facebook, label: "Facebook" },
  { href: CONTACT_INFO.social.instagram, icon: Instagram, label: "Instagram" },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage("");

    // TODO: Implement newsletter signup API
    // For now, just simulate submission
    setTimeout(() => {
      setMessage("Thank you for subscribing!");
      setEmail("");
      setIsSubmitting(false);
      setTimeout(() => setMessage(""), 3000);
    }, 1000);
  };

  return (
    <footer className="dark-section text-text-on-dark">
      <div className="px-lg py-3xl container mx-auto">
        <div className="gap-xl lg:gap-2xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {/* Column 1: Brand & Social */}
          <div className="space-y-6">
            {/* Logo */}
            <Link href="/" className="group flex w-fit items-center gap-3">
              <div className="bg-rhosyn-red flex h-14 w-14 items-center justify-center rounded-sm transition-transform group-hover:scale-105">
                <span className="font-display text-3xl font-bold text-white">
                  R
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-display text-2xl leading-tight font-semibold text-white">
                  Rhosyn
                </span>
                <span className="font-body text-text-on-dark/70 text-sm tracking-wider uppercase">
                  German Shepherds
                </span>
              </div>
            </Link>

            {/* Tagline */}
            <p className="font-body text-text-on-dark/70 max-w-sm text-base leading-relaxed">
              Breeding excellence in German Shepherds with over 53,000 pedigree
              records and championship bloodlines.
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-4">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-text-on-dark hover:bg-rhosyn-red hover:border-rhosyn-red flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 transition-all duration-300"
                    aria-label={social.label}
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-6">
            <h3 className="font-display text-xl font-semibold text-white">
              Quick Links
            </h3>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="font-body text-text-on-dark/70 hover:text-gold group inline-flex items-center gap-2 text-base transition-colors duration-200"
                  >
                    <span className="bg-gold h-px w-0 transition-all duration-300 group-hover:w-4" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Contact & Newsletter */}
          <div className="space-y-6">
            <h3 className="font-display text-xl font-semibold text-white">
              Get In Touch
            </h3>

            {/* Contact Info */}
            <div className="space-y-4">
              <a
                href={CONTACT_INFO.phone.href}
                className="font-body text-text-on-dark/70 hover:text-gold group flex items-center gap-3 text-base transition-colors"
              >
                <Phone className="h-5 w-5 transition-transform group-hover:scale-110" />
                <span className="font-medium">
                  {CONTACT_INFO.phone.display}
                </span>
              </a>
              <a
                href={CONTACT_INFO.email.href}
                className="font-body text-text-on-dark/70 hover:text-gold group flex items-center gap-3 text-base transition-colors"
              >
                <Mail className="h-5 w-5 transition-transform group-hover:scale-110" />
                {CONTACT_INFO.email.address}
              </a>
              <div className="font-body text-text-on-dark/70 flex items-start gap-3 text-base">
                <MapPin className="mt-1 h-5 w-5 flex-shrink-0" />
                <span>
                  {CONTACT_INFO.address.street}
                  <br />
                  {CONTACT_INFO.address.city}, {CONTACT_INFO.address.state}{" "}
                  {CONTACT_INFO.address.postcode}
                </span>
              </div>
            </div>

            {/* Newsletter Signup */}
            <div className="pt-4">
              <h4 className="font-body mb-3 text-sm font-semibold tracking-wider text-white uppercase">
                Newsletter
              </h4>
              <form onSubmit={handleNewsletterSubmit} className="space-y-3">
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email"
                    required
                    className="focus:border-rhosyn-red font-body w-full rounded-sm border border-white/10 bg-white/5 px-4 py-3 text-sm text-white transition-colors placeholder:text-white/30 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn btn-primary flex w-full items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? "Subscribing..." : "Subscribe"}
                  <Send className="h-4 w-4" />
                </button>
                {message && (
                  <p className="text-gold font-body text-sm">{message}</p>
                )}
              </form>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-2xl flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 md:flex-row">
          <p className="font-body text-text-on-dark/50 text-center text-sm md:text-left">
            &copy; {new Date().getFullYear()} Rhosyn German Shepherds. All
            rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="/legal/terms"
              className="font-body text-text-on-dark/50 hover:text-gold text-sm transition-colors"
            >
              Terms of Service
            </Link>
            <Link
              href="/legal/privacy"
              className="font-body text-text-on-dark/50 hover:text-gold text-sm transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/legal/cookies"
              className="font-body text-text-on-dark/50 hover:text-gold text-sm transition-colors"
            >
              Cookies
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
