'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Facebook, Instagram, Mail, Phone, MapPin, Send } from 'lucide-react';
import { CONTACT_INFO } from '@/lib/contact';

const quickLinks = [
  { href: '/dogs', label: 'Our Dogs' },
  { href: '/pedigree', label: 'Pedigree Database' },
  { href: '/about', label: 'About Us' },
  { href: '/contact', label: 'Contact' },
  { href: '/faq', label: 'FAQ' },
  { href: '/legal/privacy', label: 'Privacy Policy' },
];

const socialLinks = [
  { href: CONTACT_INFO.social.facebook, icon: Facebook, label: 'Facebook' },
  { href: CONTACT_INFO.social.instagram, icon: Instagram, label: 'Instagram' },
];

export default function Footer() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage('');

    // TODO: Implement newsletter signup API
    // For now, just simulate submission
    setTimeout(() => {
      setMessage('Thank you for subscribing!');
      setEmail('');
      setIsSubmitting(false);
      setTimeout(() => setMessage(''), 3000);
    }, 1000);
  };

  return (
    <footer className="dark-section text-text-on-dark">
      <div className="container mx-auto px-lg py-3xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-xl lg:gap-2xl">
          {/* Column 1: Brand & Social */}
          <div className="space-y-6">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group w-fit">
              <div className="w-14 h-14 bg-rhosyn-red rounded-sm flex items-center justify-center transition-transform group-hover:scale-105">
                <span className="text-white font-display font-bold text-3xl">R</span>
              </div>
              <div className="flex flex-col">
                <span className="font-display text-2xl font-semibold text-white leading-tight">
                  Rhosyn
                </span>
                <span className="font-body text-sm text-text-on-dark/70 uppercase tracking-wider">
                  German Shepherds
                </span>
              </div>
            </Link>

            {/* Tagline */}
            <p className="font-body text-base text-text-on-dark/70 leading-relaxed max-w-sm">
              Breeding excellence in German Shepherds with over 53,000 pedigree records
              and championship bloodlines.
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
                    className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-text-on-dark hover:bg-rhosyn-red hover:border-rhosyn-red transition-all duration-300"
                    aria-label={social.label}
                  >
                    <Icon className="w-5 h-5" />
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
                    className="font-body text-base text-text-on-dark/70 hover:text-gold transition-colors duration-200 inline-flex items-center gap-2 group"
                  >
                    <span className="w-0 h-px bg-gold group-hover:w-4 transition-all duration-300" />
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
                className="font-body text-base text-text-on-dark/70 hover:text-gold transition-colors flex items-center gap-3 group"
              >
                <Phone className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="font-medium">{CONTACT_INFO.phone.display}</span>
              </a>
              <a
                href={CONTACT_INFO.email.href}
                className="font-body text-base text-text-on-dark/70 hover:text-gold transition-colors flex items-center gap-3 group"
              >
                <Mail className="w-5 h-5 group-hover:scale-110 transition-transform" />
                {CONTACT_INFO.email.address}
              </a>
              <div className="font-body text-base text-text-on-dark/70 flex items-start gap-3">
                <MapPin className="w-5 h-5 mt-1 flex-shrink-0" />
                <span>
                  {CONTACT_INFO.address.street}
                  <br />
                  {CONTACT_INFO.address.city}, {CONTACT_INFO.address.state} {CONTACT_INFO.address.postcode}
                </span>
              </div>
            </div>

            {/* Newsletter Signup */}
            <div className="pt-4">
              <h4 className="font-body text-sm font-semibold text-white uppercase tracking-wider mb-3">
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
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-sm text-white placeholder:text-white/30 focus:border-rhosyn-red focus:outline-none transition-colors font-body text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Subscribing...' : 'Subscribe'}
                  <Send className="w-4 h-4" />
                </button>
                {message && (
                  <p className="text-sm text-gold font-body">{message}</p>
                )}
              </form>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-2xl pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="font-body text-sm text-text-on-dark/50 text-center md:text-left">
            &copy; {new Date().getFullYear()} Rhosyn German Shepherds. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="/legal/terms"
              className="font-body text-sm text-text-on-dark/50 hover:text-gold transition-colors"
            >
              Terms of Service
            </Link>
            <Link
              href="/legal/privacy"
              className="font-body text-sm text-text-on-dark/50 hover:text-gold transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/legal/cookies"
              className="font-body text-sm text-text-on-dark/50 hover:text-gold transition-colors"
            >
              Cookies
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
