/**
 * Email module for rhosyngsd.com
 * SMTP-based email sending for contact forms, verification codes, and newsletters
 */

// Configuration
export { emailConfig } from './config';
export type { EmailConfig } from './config';

// Client and utilities
export {
  getEmailClient,
  verifyEmailConnection,
  closeEmailConnection,
  sendEmail,
  type EmailOptions,
} from './client';

// Main sending functions
export {
  sendVerificationEmail,
  sendContactNotification,
  sendNewsletter,
  sendTestEmail,
  generateVerificationCode,
  getVerificationExpiry,
} from './send';

// Types for templates
export type { ContactFormData } from './templates/contact';
export type { NewsletterData } from './templates/newsletter';
export type { VerificationEmailData } from './templates/verification';
export type { NewsletterConfirmationData } from './templates/newsletter-confirmation';
