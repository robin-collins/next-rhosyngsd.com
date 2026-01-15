/**
 * Privacy-focused analytics using Umami
 *
 * Umami is a GDPR-compliant, cookie-free analytics solution that respects user privacy.
 * All tracking is optional and can be disabled via environment variables.
 *
 * @see https://umami.is/docs
 */

/**
 * Check if analytics is enabled via environment variables
 */
export function isAnalyticsEnabled(): boolean {
  return !!(
    process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID &&
    process.env.NEXT_PUBLIC_UMAMI_ENABLED !== "false"
  );
}

/**
 * Get Umami configuration from environment variables
 */
export function getAnalyticsConfig() {
  return {
    websiteId: process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID || "",
    scriptUrl:
      process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL || "/analytics/script.js",
    domains: process.env.NEXT_PUBLIC_UMAMI_DOMAINS || "",
    enabled: isAnalyticsEnabled(),
  };
}

/**
 * Event names for custom tracking
 */
export const AnalyticsEvents = {
  // Dog profile interactions
  DOG_PROFILE_VIEW: "dog-profile-view",
  DOG_PEDIGREE_EXPAND: "dog-pedigree-expand",
  DOG_LINEBREEDING_VIEW: "dog-linebreeding-view",

  // Search interactions
  SEARCH_QUERY: "search-query",
  SEARCH_FILTER_APPLY: "search-filter-apply",
  SEARCH_RESULT_CLICK: "search-result-click",

  // Contact interactions
  CONTACT_FORM_VIEW: "contact-form-view",
  CONTACT_FORM_SUBMIT: "contact-form-submit",
  CONTACT_FORM_SUCCESS: "contact-form-success",

  // Navigation
  MENU_OPEN: "menu-open",
  EXTERNAL_LINK_CLICK: "external-link-click",

  // Content engagement
  ARTICLE_VIEW: "article-view",
  ARTICLE_SHARE: "article-share",
  FAQ_EXPAND: "faq-expand",

  // Newsletter
  NEWSLETTER_SUBSCRIBE: "newsletter-subscribe",
} as const;

export type AnalyticsEvent =
  (typeof AnalyticsEvents)[keyof typeof AnalyticsEvents];

/**
 * Event data structure for custom properties
 */
export interface EventData {
  [key: string]: string | number | boolean | undefined;
}

/**
 * Track a custom event with Umami
 *
 * @param eventName - Name of the event to track
 * @param eventData - Optional additional data about the event
 *
 * @example
 * ```ts
 * trackEvent('dog-profile-view', { dogId: '123', name: 'Rex' });
 * trackEvent('search-query', { query: 'german shepherd', results: 42 });
 * ```
 */
export function trackEvent(
  eventName: AnalyticsEvent | string,
  eventData?: EventData,
): void {
  if (!isAnalyticsEnabled()) {
    return;
  }

  // Only track on client side
  if (typeof window === "undefined") {
    return;
  }

  // Check if Umami is loaded
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const umami = (window as any).umami;
  if (!umami || typeof umami.track !== "function") {
    console.warn("[Analytics] Umami not loaded, skipping event:", eventName);
    return;
  }

  try {
    umami.track(eventName, eventData);
  } catch (error) {
    console.error("[Analytics] Failed to track event:", eventName, error);
  }
}

/**
 * Track a page view manually (normally automatic)
 *
 * @param url - Optional URL to track (defaults to current page)
 * @param referrer - Optional referrer URL
 */
export function trackPageView(url?: string, referrer?: string): void {
  if (!isAnalyticsEnabled()) {
    return;
  }

  if (typeof window === "undefined") {
    return;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const umami = (window as any).umami;
  if (!umami || typeof umami.track !== "function") {
    return;
  }

  try {
    umami.track((props: { url?: string; referrer?: string }) => ({
      ...props,
      url: url || props.url,
      referrer: referrer || props.referrer,
    }));
  } catch (error) {
    console.error("[Analytics] Failed to track page view:", error);
  }
}

/**
 * Create a tracked link component wrapper
 *
 * @example
 * ```tsx
 * <a href="/dogs/123" onClick={() => trackLink('dog-profile', '/dogs/123')}>
 *   View Dog Profile
 * </a>
 * ```
 */
export function trackLink(
  eventName: string,
  href: string,
  eventData?: EventData,
): void {
  trackEvent(eventName, {
    ...eventData,
    href,
  });
}

/**
 * Utility to create a tracked search event
 */
export function trackSearch(
  query: string,
  filters?: Record<string, unknown>,
  resultsCount?: number,
): void {
  trackEvent(AnalyticsEvents.SEARCH_QUERY, {
    query,
    filters: filters ? JSON.stringify(filters) : undefined,
    resultsCount,
  });
}

/**
 * Utility to track contact form events
 */
export function trackContactForm(
  action: "view" | "submit" | "success",
  details?: EventData,
): void {
  const eventMap = {
    view: AnalyticsEvents.CONTACT_FORM_VIEW,
    submit: AnalyticsEvents.CONTACT_FORM_SUBMIT,
    success: AnalyticsEvents.CONTACT_FORM_SUCCESS,
  };

  trackEvent(eventMap[action], details);
}

/**
 * Utility to track dog profile views
 */
export function trackDogProfile(
  dogId: string | number,
  dogName?: string,
  additionalData?: EventData,
): void {
  trackEvent(AnalyticsEvents.DOG_PROFILE_VIEW, {
    dogId: String(dogId),
    dogName,
    ...additionalData,
  });
}
