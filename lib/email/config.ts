import { z } from "zod";

/**
 * Email configuration schema with environment variable validation
 */
const emailConfigSchema = z.object({
  smtp: z.object({
    host: z.string().min(1, "SMTP_HOST is required"),
    port: z.coerce.number().int().positive().default(587),
    secure: z.boolean().default(false), // true for 465, false for other ports
    auth: z.object({
      user: z.string().min(1, "SMTP_USER is required"),
      pass: z.string().min(1, "SMTP_PASS is required"),
    }),
  }),
  from: z.string().email("SMTP_FROM must be a valid email"),
  verification: z.object({
    codeLength: z.number().int().min(4).max(8).default(6),
    expiryMinutes: z.number().int().min(5).max(60).default(30),
  }),
});

/**
 * Parse and validate email configuration from environment variables
 */
function getEmailConfig() {
  const config = {
    smtp: {
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 587,
      secure: process.env.SMTP_PORT === "465", // Auto-detect secure mode
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS || process.env.SMTP_PASSWORD,
      },
    },
    from: process.env.SMTP_FROM,
    verification: {
      codeLength: process.env.EMAIL_VERIFICATION_CODE_LENGTH
        ? parseInt(process.env.EMAIL_VERIFICATION_CODE_LENGTH, 10)
        : 6,
      expiryMinutes: process.env.EMAIL_VERIFICATION_EXPIRY_MINUTES
        ? parseInt(process.env.EMAIL_VERIFICATION_EXPIRY_MINUTES, 10)
        : 30,
    },
  };

  // Validate configuration
  const result = emailConfigSchema.safeParse(config);

  if (!result.success) {
    const errors = result.error.issues
      .map((e) => `${e.path.join(".")}: ${e.message}`)
      .join(", ");
    throw new Error(`Email configuration error: ${errors}`);
  }

  return result.data;
}

export const emailConfig = getEmailConfig();
export type EmailConfig = z.infer<typeof emailConfigSchema>;
