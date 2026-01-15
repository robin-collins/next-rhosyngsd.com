/**
 * Main email sending functions for rhosyngsd.com
 * Provides high-level interfaces for sending different types of emails
 */

import { sendEmail, type EmailOptions } from "./client";
import { emailConfig } from "./config";
import {
  generateVerificationText,
  generateVerificationHtml,
  getVerificationSubject,
} from "./templates/verification";
import {
  generateContactText,
  generateContactHtml,
  getContactSubject,
  type ContactFormData,
} from "./templates/contact";
import {
  generateNewsletterText,
  generateNewsletterHtml,
  type NewsletterData,
} from "./templates/newsletter";

/**
 * Generate a random 6-digit verification code
 */
export function generateVerificationCode(): string {
  const length = emailConfig.verification.codeLength;
  const min = Math.pow(10, length - 1);
  const max = Math.pow(10, length) - 1;
  const code = Math.floor(Math.random() * (max - min + 1)) + min;
  return code.toString();
}

/**
 * Calculate verification code expiry time
 */
export function getVerificationExpiry(): Date {
  const now = new Date();
  const expiryMs = emailConfig.verification.expiryMinutes * 60 * 1000;
  return new Date(now.getTime() + expiryMs);
}

/**
 * Send verification code email
 *
 * @param email - Recipient email address
 * @param code - 6-digit verification code
 * @returns Promise that resolves when email is sent
 *
 * @example
 * const code = generateVerificationCode();
 * await sendVerificationEmail('user@example.com', code);
 */
export async function sendVerificationEmail(
  email: string,
  code: string,
): Promise<void> {
  const data = {
    code,
    expiryMinutes: emailConfig.verification.expiryMinutes,
  };

  const emailOptions: EmailOptions = {
    to: email,
    subject: getVerificationSubject(),
    text: generateVerificationText(data),
    html: generateVerificationHtml(data),
  };

  await sendEmail(emailOptions);
}

/**
 * Send contact form notification to kennel administrators
 *
 * @param formData - Contact form submission data
 * @param adminEmail - Administrator email address (or multiple addresses)
 * @returns Promise that resolves when email is sent
 *
 * @example
 * await sendContactNotification({
 *   name: 'John Doe',
 *   email: 'john@example.com',
 *   phone: '555-1234',
 *   message: 'I am interested in your puppies...',
 *   submittedAt: new Date(),
 *   ipAddress: '192.168.1.1'
 * }, 'admin@rhosyngsd.com');
 */
export async function sendContactNotification(
  formData: ContactFormData,
  adminEmail: string | string[],
): Promise<void> {
  const emailOptions: EmailOptions = {
    to: adminEmail,
    subject: getContactSubject(formData.name),
    text: generateContactText(formData),
    html: generateContactHtml(formData),
    replyTo: formData.email, // Allow direct reply to the sender
  };

  await sendEmail(emailOptions);
}

/**
 * Send newsletter to subscribers
 *
 * @param subscribers - Array of subscriber email addresses
 * @param content - Newsletter content data
 * @param batchSize - Number of emails to send per batch (default: 50)
 * @returns Promise that resolves when all emails are sent
 *
 * @example
 * await sendNewsletter(
 *   ['subscriber1@example.com', 'subscriber2@example.com'],
 *   {
 *     subject: 'Monthly Newsletter - January 2026',
 *     preheader: 'News from Rhosyn German Shepherds',
 *     content: '<h2>Welcome to our newsletter</h2><p>This month...</p>',
 *     unsubscribeUrl: 'https://rhosyngsd.com/unsubscribe?token=xxx'
 *   }
 * );
 */
export async function sendNewsletter(
  subscribers: string[],
  content: NewsletterData,
  batchSize: number = 50,
): Promise<void> {
  // Send emails in batches to avoid overwhelming the SMTP server
  const batches: string[][] = [];
  for (let i = 0; i < subscribers.length; i += batchSize) {
    batches.push(subscribers.slice(i, i + batchSize));
  }

  console.log(
    `Sending newsletter to ${subscribers.length} subscribers in ${batches.length} batches`,
  );

  for (let i = 0; i < batches.length; i++) {
    const batch = batches[i];
    if (!batch) continue;
    console.log(
      `Processing batch ${i + 1}/${batches.length} (${batch.length} recipients)`,
    );

    // Send all emails in batch concurrently
    const promises = batch.map((email) =>
      sendEmail({
        to: email,
        subject: content.subject,
        text: generateNewsletterText(content),
        html: generateNewsletterHtml(content),
      }).catch((error) => {
        // Log error but don't fail the entire batch
        console.error(`Failed to send newsletter to ${email}:`, error);
        return null;
      }),
    );

    await Promise.all(promises);

    // Small delay between batches to respect rate limits
    if (i < batches.length - 1) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }

  console.log("Newsletter sending complete");
}

/**
 * Send a test email to verify configuration
 *
 * @param testEmail - Email address to send test to
 * @returns Promise that resolves when test email is sent
 *
 * @example
 * await sendTestEmail('admin@rhosyngsd.com');
 */
export async function sendTestEmail(testEmail: string): Promise<void> {
  const emailOptions: EmailOptions = {
    to: testEmail,
    subject: "Test Email - Rhosyn GSD Email System",
    text: `
This is a test email from the Rhosyn German Shepherds email system.

If you received this email, your SMTP configuration is working correctly.

Timestamp: ${new Date().toISOString()}
Configuration:
- SMTP Host: ${emailConfig.smtp.host}
- SMTP Port: ${emailConfig.smtp.port}
- From Address: ${emailConfig.from}

---
Rhosyn German Shepherds Email System
    `.trim(),
    html: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
    .success { background: #d4edda; border: 1px solid #c3e6cb; padding: 15px; border-radius: 4px; color: #155724; }
    .info { background: #f8f9fa; padding: 15px; border-radius: 4px; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="success">
    <h2>✓ Email Configuration Test Successful</h2>
    <p>Your SMTP configuration is working correctly!</p>
  </div>

  <div class="info">
    <h3>Configuration Details</h3>
    <ul>
      <li><strong>SMTP Host:</strong> ${emailConfig.smtp.host}</li>
      <li><strong>SMTP Port:</strong> ${emailConfig.smtp.port}</li>
      <li><strong>From Address:</strong> ${emailConfig.from}</li>
      <li><strong>Timestamp:</strong> ${new Date().toISOString()}</li>
    </ul>
  </div>

  <p style="margin-top: 30px; color: #666; font-size: 14px;">
    This is an automated test message from the Rhosyn German Shepherds email system.
  </p>
</body>
</html>
    `.trim(),
  };

  await sendEmail(emailOptions);
}
