/**
 * Centralized contact information for Rhosyn German Shepherds
 */

export const CONTACT_INFO = {
  phone: {
    raw: "+61299999999", // Replace with actual phone number
    display: "(02) 9999 9999", // Australian format
    href: "tel:+61299999999",
  },
  email: {
    address: "info@rhosyngsd.com",
    href: "mailto:info@rhosyngsd.com",
  },
  address: {
    street: "123 Shepherd Lane",
    city: "Anytown",
    state: "NSW",
    postcode: "2000",
    country: "Australia",
  },
  social: {
    facebook: "https://facebook.com/rhosyngsd",
    instagram: "https://instagram.com/rhosyngsd",
  },
} as const;

/**
 * Format a phone number for display
 * @param raw Raw phone number (e.g., '+61299999999')
 * @returns Formatted phone number (e.g., '(02) 9999 9999')
 */
export function formatPhoneNumber(raw: string): string {
  // Remove non-digit characters
  const digits = raw.replace(/\D/g, "");

  // Australian mobile format: 04XX XXX XXX
  if (digits.startsWith("614")) {
    return `${digits.slice(2, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}`;
  }

  // Australian landline format: (0X) XXXX XXXX
  if (digits.startsWith("61") && digits.length === 11) {
    return `(0${digits.slice(2, 3)}) ${digits.slice(3, 7)} ${digits.slice(7)}`;
  }

  // Default: return raw
  return raw;
}
