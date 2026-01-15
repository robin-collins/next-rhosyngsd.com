/**
 * Analytics Configuration
 *
 * Privacy-focused analytics using Umami (self-hosted, GDPR-compliant, cookie-free)
 * See: https://umami.is/
 */

export interface AnalyticsConfig {
  enabled: boolean;
  scriptUrl: string;
  websiteId: string;
  domains: string;
}

/**
 * Get analytics configuration from environment variables
 */
export function getAnalyticsConfig(): AnalyticsConfig {
  const enabled = process.env.NEXT_PUBLIC_UMAMI_ENABLED === "true";
  const scriptUrl =
    process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL || "/analytics/script.js";
  const websiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID || "";
  const domains = process.env.NEXT_PUBLIC_UMAMI_DOMAINS || "rhosyngsd.com";

  return {
    enabled: enabled && !!websiteId,
    scriptUrl,
    websiteId,
    domains,
  };
}

/**
 * Track custom event (client-side only)
 *
 * @example
 * trackEvent('dog-view', { name: 'Rhosyn Champion' });
 * trackEvent('search', { query: 'german shepherd' });
 */
export function trackEvent(
  eventName: string,
  eventData?: Record<string, unknown>,
) {
  if (typeof window === "undefined") return;

  // Check if Umami is loaded
  // @ts-expect-error umami is not typed
  const umami = window.umami;

  if (umami && typeof umami.track === "function") {
    umami.track(eventName, eventData);
  } else if (process.env.NODE_ENV === "development") {
    console.log("[Analytics] Track event:", eventName, eventData);
  }
}

/**
 * Track page view (usually automatic with Umami)
 *
 * @param path - Page path to track (optional, defaults to current path)
 */
export function trackPageView(path?: string) {
  if (typeof window === "undefined") return;

  // @ts-expect-error umami is not typed
  const umami = window.umami;

  if (umami && typeof umami.track === "function") {
    umami.track((view: (path?: string) => void) => view(path));
  }
}
