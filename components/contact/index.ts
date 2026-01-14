/**
 * Contact form components with email verification
 *
 * Provides a complete contact form solution with:
 * - Client-side validation using Zod
 * - Email verification via 6-digit code
 * - Rate limiting and spam prevention
 * - Honeypot field for bot detection
 */

export { default as ContactForm } from './ContactForm';
export { default as VerificationModal } from './VerificationModal';
export type { ContactFormData } from './ContactForm';
