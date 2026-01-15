// @ts-expect-error - nodemailer will be installed when email feature is enabled
import nodemailer from "nodemailer";
// @ts-expect-error - nodemailer will be installed when email feature is enabled
import type { Transporter } from "nodemailer";
import { emailConfig } from "./config";

/**
 * Nodemailer transporter instance with connection pooling
 */
let transporter: Transporter | null = null;

/**
 * Get or create the email transporter
 * Uses connection pooling for better performance
 */
export function getEmailClient(): Transporter {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: emailConfig.smtp.host,
      port: emailConfig.smtp.port,
      secure: emailConfig.smtp.secure,
      auth: {
        user: emailConfig.smtp.auth.user,
        pass: emailConfig.smtp.auth.pass,
      },
      pool: true, // Enable connection pooling
      maxConnections: 5,
      maxMessages: 100,
      rateDelta: 1000, // Rate limit: 1 second between messages
      rateLimit: 5, // Max 5 messages per rateDelta
    });

    // Handle connection errors
    transporter.on("error", (error: Error) => {
      console.error("SMTP connection error:", error);
    });

    // Log idle state for debugging
    transporter.on("idle", () => {
      console.debug("SMTP transporter is idle and ready");
    });
  }

  return transporter;
}

/**
 * Verify SMTP connection
 * Call this on application startup to ensure email is configured correctly
 */
export async function verifyEmailConnection(): Promise<boolean> {
  try {
    const client = getEmailClient();
    await client.verify();
    console.log("Email connection verified successfully");
    return true;
  } catch (error) {
    console.error("Email connection verification failed:", error);
    return false;
  }
}

/**
 * Close the email transporter connection
 * Call this on application shutdown
 */
export function closeEmailConnection(): void {
  if (transporter) {
    transporter.close();
    transporter = null;
    console.log("Email connection closed");
  }
}

/**
 * Email sending options
 */
export interface EmailOptions {
  to: string | string[];
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
  cc?: string | string[];
  bcc?: string | string[];
}

/**
 * Send an email with error handling
 */
export async function sendEmail(options: EmailOptions): Promise<void> {
  const client = getEmailClient();

  try {
    const info = await client.sendMail({
      from: emailConfig.from,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html || options.text,
      replyTo: options.replyTo,
      cc: options.cc,
      bcc: options.bcc,
    });

    console.log("Email sent successfully:", {
      messageId: info.messageId,
      to: options.to,
      subject: options.subject,
    });
  } catch (error) {
    console.error("Failed to send email:", error);
    throw new Error(
      `Email delivery failed: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}
