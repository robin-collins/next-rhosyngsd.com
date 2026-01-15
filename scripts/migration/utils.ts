/**
 * Migration Utility Functions
 */

/**
 * Normalize dog name for consistent matching
 * Handles German name variants: von, vom, von der, v.d., aus der
 */
export function normalizeDogName(name: string | null | undefined): string {
  if (!name) return "";

  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ") // Normalize multiple spaces
    .replace(/\bvon der\b/gi, "vd")
    .replace(/\bv\.d\.\b/gi, "vd")
    .replace(/\bv\. d\.\b/gi, "vd")
    .replace(/\baus der\b/gi, "ad")
    .replace(/\bvon\b/gi, "v")
    .replace(/\bvom\b/gi, "v");
}

/**
 * Convert MariaDB Y/N enum to PostgreSQL boolean
 */
export function yesNoToBoolean(value: string | null | undefined): boolean {
  return value?.toUpperCase() === "Y";
}

/**
 * Convert MariaDB True/False enum to PostgreSQL boolean
 */
export function trueFalseToBoolean(value: string | null | undefined): boolean {
  return value?.toLowerCase() === "true";
}

/**
 * Sanitize text content, handling null/undefined and trimming whitespace
 */
export function sanitizeText(text: string | null | undefined): string | null {
  if (!text) return null;
  const trimmed = text.trim();
  return trimmed === "" ? null : trimmed;
}

/**
 * Convert MariaDB date to PostgreSQL date format
 * Handles invalid dates (0000-00-00)
 */
export function convertDate(
  date: Date | string | null | undefined,
): string | null {
  if (!date) return null;

  const dateStr = typeof date === "string" ? date : date.toISOString();

  // Handle invalid MariaDB dates
  if (dateStr.startsWith("0000-00-00")) return null;

  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return null;
    return d.toISOString().split("T")[0]; // Return YYYY-MM-DD
  } catch {
    return null;
  }
}

/**
 * Convert MariaDB timestamp to PostgreSQL timestamptz
 * Handles invalid timestamps (0000-00-00 00:00:00) and invalid Date objects
 */
export function convertTimestamp(
  timestamp: Date | string | null | undefined,
): string | null {
  if (!timestamp) return null;

  try {
    // If it's already a Date object, check if it's valid first
    if (timestamp instanceof Date) {
      if (isNaN(timestamp.getTime())) return null;
      return timestamp.toISOString();
    }

    // Handle string input
    const tsStr = timestamp;

    // Handle invalid MariaDB timestamps
    if (tsStr.startsWith("0000-00-00")) return null;

    // Handle literal string 'null' or 'NULL'
    if (tsStr.toLowerCase() === "null") return null;

    const d = new Date(tsStr);
    if (isNaN(d.getTime())) return null;
    return d.toISOString();
  } catch {
    return null;
  }
}

/**
 * Clean HTML content for PayloadCMS rich text
 * Simple cleanup - full conversion would use a proper HTML parser
 */
export function cleanHtmlContent(
  html: string | null | undefined,
): string | null {
  if (!html) return null;

  // Basic sanitization
  const cleaned = html
    .trim()
    // Remove potentially dangerous tags
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
    // Normalize line breaks
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n");

  return cleaned === "" ? null : cleaned;
}

/**
 * Create a progress bar string
 */
export function progressBar(
  current: number,
  total: number,
  width: number = 40,
): string {
  const percent = Math.min(100, Math.round((current / total) * 100));
  const filled = Math.round((width * percent) / 100);
  const empty = width - filled;

  return `[${"█".repeat(filled)}${" ".repeat(empty)}] ${percent}%`;
}

/**
 * Format number with thousand separators
 */
export function formatNumber(num: number): string {
  return num.toLocaleString("en-US");
}

/**
 * Create a slug from a string (for URLs)
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "") // Remove non-word chars
    .replace(/[\s_-]+/g, "-") // Replace spaces, underscores with -
    .replace(/^-+|-+$/g, ""); // Remove leading/trailing dashes
}

/**
 * Chunk an array into smaller batches
 */
export function chunk<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

/**
 * Sleep for specified milliseconds
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Retry a function with exponential backoff
 */
export async function retry<T>(
  fn: () => Promise<T>,
  maxAttempts: number = 3,
  delayMs: number = 1000,
): Promise<T> {
  let lastError: Error;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      if (attempt < maxAttempts) {
        const delay = delayMs * Math.pow(2, attempt - 1);
        console.warn(`Attempt ${attempt} failed, retrying in ${delay}ms...`);
        await sleep(delay);
      }
    }
  }

  throw lastError!;
}
