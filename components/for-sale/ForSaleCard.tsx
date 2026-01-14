/**
 * ForSaleCard Component
 * Displays a for-sale listing with price and availability status
 *
 * Features:
 * - Primary listing image
 * - Title and description excerpt
 * - Price display (or "Price on Request")
 * - Availability badge (Available, Reserved, Sold)
 * - Sex badge
 * - Date of birth
 * - Contact button
 * - Links to sire/dam if available
 */

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

export type ForSaleStatus = 'draft' | 'available' | 'reserved' | 'sold';

export interface ForSaleListing {
  id: number;
  slug: string;
  title: string;
  description: string; // Rich text as string
  price?: number | null;
  status: ForSaleStatus;
  sex?: 'male' | 'female' | null;
  dateOfBirth?: string | null;
  images?: Array<{
    id: number;
    url: string;
    alt?: string;
  }>;
  sireLink?: string | null;
  damLink?: string | null;
  publishedAt?: string | null;
}

interface ForSaleCardProps {
  listing: ForSaleListing;
  priority?: boolean;
  className?: string;
}

/**
 * Get status badge configuration
 */
const getStatusBadge = (status: ForSaleStatus) => {
  const badges = {
    draft: {
      label: 'Draft',
      colorClasses: 'bg-gray-100 text-gray-700 border-gray-300',
    },
    available: {
      label: 'Available',
      colorClasses: 'bg-green-100 text-green-700 border-green-300',
    },
    reserved: {
      label: 'Reserved',
      colorClasses: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    },
    sold: {
      label: 'Sold',
      colorClasses: 'bg-red-100 text-red-700 border-red-300',
    },
  };

  return badges[status];
};

/**
 * Format price in GBP
 */
const formatPrice = (price?: number | null): string => {
  if (!price) {
    return 'Price on Request';
  }
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

/**
 * Calculate age from date of birth
 */
const calculateAge = (dateOfBirth?: string | null): string | null => {
  if (!dateOfBirth) return null;

  const dob = new Date(dateOfBirth);
  const now = new Date();
  const months = (now.getFullYear() - dob.getFullYear()) * 12 + now.getMonth() - dob.getMonth();

  if (months < 1) {
    const days = Math.floor((now.getTime() - dob.getTime()) / (1000 * 60 * 60 * 24));
    return `${days} day${days !== 1 ? 's' : ''} old`;
  } else if (months < 12) {
    return `${months} month${months !== 1 ? 's' : ''} old`;
  } else {
    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;
    if (remainingMonths === 0) {
      return `${years} year${years !== 1 ? 's' : ''} old`;
    }
    return `${years} year${years !== 1 ? 's' : ''}, ${remainingMonths} month${remainingMonths !== 1 ? 's' : ''} old`;
  }
};

/**
 * Extract plain text from rich text (basic HTML stripping)
 */
const extractPlainText = (html: string, maxLength: number = 150): string => {
  const text = html.replace(/<[^>]*>/g, '').trim();
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
};

export const ForSaleCard: React.FC<ForSaleCardProps> = ({
  listing,
  priority = false,
  className = '',
}) => {
  const statusBadge = getStatusBadge(listing.status);
  const age = calculateAge(listing.dateOfBirth);
  const primaryImage = listing.images?.[0];
  const descriptionExcerpt = extractPlainText(listing.description);

  return (
    <div
      className={`
        group block
        bg-warm-white rounded-lg overflow-hidden
        border border-soft-gray
        transition-all duration-300 ease-smooth
        hover:shadow-lg hover:-translate-y-1
        ${className}
      `}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] bg-zinc-100">
        {primaryImage ? (
          <Image
            src={primaryImage.url}
            alt={primaryImage.alt || listing.title}
            fill
            className="object-cover"
            priority={priority}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-zinc-400">
            <svg
              className="w-16 h-16"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        )}

        {/* Status Badge Overlay */}
        <div className="absolute top-3 left-3">
          <span
            className={`
              inline-flex items-center justify-center
              px-3 py-1.5
              text-xs font-semibold tracking-wide uppercase
              rounded-full border-2 shadow-md
              ${statusBadge.colorClasses}
            `}
          >
            {statusBadge.label}
          </span>
        </div>

        {/* Sex Badge */}
        {listing.sex && (
          <div className="absolute top-3 right-3">
            <span
              className={`
                inline-flex items-center justify-center
                w-8 h-8 rounded-full
                text-xs font-bold
                border-2 shadow-md
                ${
                  listing.sex === 'male'
                    ? 'bg-blue-100 text-blue-700 border-blue-300'
                    : 'bg-pink-100 text-pink-700 border-pink-300'
                }
              `}
            >
              {listing.sex === 'male' ? 'M' : 'F'}
            </span>
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="p-5">
        {/* Title */}
        <h3
          className="
            font-display text-xl font-semibold mb-2
            text-text-primary
            transition-colors duration-300
            group-hover:text-rhosyn-red
          "
        >
          {listing.title}
        </h3>

        {/* Age */}
        {age && (
          <p className="text-sm text-text-secondary mb-2">
            {age}
          </p>
        )}

        {/* Description Excerpt */}
        <p className="text-sm text-text-muted mb-4 line-clamp-2">
          {descriptionExcerpt}
        </p>

        {/* Price */}
        <div className="mb-4">
          <span className="text-2xl font-bold text-rhosyn-red">
            {formatPrice(listing.price)}
          </span>
        </div>

        {/* Parentage */}
        {(listing.sireLink || listing.damLink) && (
          <div className="mb-4 text-xs text-text-secondary space-y-1">
            {listing.sireLink && (
              <div className="flex items-center gap-1">
                <span className="font-semibold">Sire:</span>
                <Link
                  href={listing.sireLink}
                  className="text-rhosyn-red hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  View Profile
                </Link>
              </div>
            )}
            {listing.damLink && (
              <div className="flex items-center gap-1">
                <span className="font-semibold">Dam:</span>
                <Link
                  href={listing.damLink}
                  className="text-rhosyn-red hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  View Profile
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Link
            href={`/for-sale/${listing.slug}`}
            className="
              flex-1
              inline-flex items-center justify-center
              px-4 py-2.5
              bg-rhosyn-red text-white
              font-semibold text-sm
              rounded-lg
              transition-all duration-300
              hover:bg-rhosyn-red/90 hover:shadow-md
            "
          >
            View Details
          </Link>
          <Link
            href="/contact"
            className="
              inline-flex items-center justify-center
              px-4 py-2.5
              bg-white text-rhosyn-red
              font-semibold text-sm
              border-2 border-rhosyn-red
              rounded-lg
              transition-all duration-300
              hover:bg-rhosyn-red/5
            "
          >
            Contact
          </Link>
        </div>
      </div>
    </div>
  );
};
