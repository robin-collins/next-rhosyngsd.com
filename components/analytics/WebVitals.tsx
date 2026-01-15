"use client";

/**
 * Web Vitals Reporting Component
 *
 * Reports Core Web Vitals metrics to the console in development
 * and can be extended to send to analytics services in production.
 *
 * Metrics tracked:
 * - CLS (Cumulative Layout Shift)
 * - FID (First Input Delay)
 * - FCP (First Contentful Paint)
 * - LCP (Largest Contentful Paint)
 * - TTFB (Time to First Byte)
 * - INP (Interaction to Next Paint)
 */

import { useEffect } from "react";
import { onCLS, onFID, onFCP, onLCP, onTTFB, onINP, Metric } from "web-vitals";

interface WebVitalsConfig {
  /** Whether to report metrics (default: true in production) */
  enabled?: boolean;
  /** Whether to log to console (default: true in development) */
  debug?: boolean;
  /** Optional callback for custom reporting */
  onMetric?: (metric: Metric) => void;
}

/**
 * Format metric value for display
 */
function formatValue(metric: Metric): string {
  const value = Math.round(metric.value);
  const unit = metric.name === "CLS" ? "" : "ms";
  return `${value}${unit}`;
}

/**
 * Get rating color for console output
 */
function getRatingColor(rating: string): string {
  switch (rating) {
    case "good":
      return "#0CCE6A"; // Green
    case "needs-improvement":
      return "#FFA400"; // Orange
    case "poor":
      return "#FF4E42"; // Red
    default:
      return "#8E8E93"; // Gray
  }
}

/**
 * Report metric to console (development) or analytics (production)
 */
function reportMetric(metric: Metric, config: WebVitalsConfig) {
  const { debug, onMetric } = config;

  // Log to console in development or when debug is enabled
  if (debug || process.env.NODE_ENV === "development") {
    console.log(
      `%c${metric.name}%c ${formatValue(metric)} %c${metric.rating}`,
      "font-weight: bold; font-size: 12px;",
      "font-size: 12px;",
      `font-size: 12px; color: ${getRatingColor(metric.rating)};`,
    );
  }

  // Send to Umami Analytics
  if (typeof window !== "undefined") {
    // @ts-expect-error umami is not typed
    const umami = window.umami;

    if (umami && typeof umami.track === "function") {
      umami.track("web-vital", {
        metric: metric.name,
        value: Math.round(metric.value),
        rating: metric.rating,
        path: window.location.pathname,
      });
    }
  }

  // Send to custom callback
  if (onMetric) {
    onMetric(metric);
  }
}

/**
 * Web Vitals Component
 *
 * Add this component to your app layout to automatically track performance metrics.
 */
export function WebVitals({
  enabled = true,
  debug = false,
  onMetric,
}: WebVitalsConfig = {}) {
  useEffect(() => {
    if (!enabled) return;

    const config = { enabled, debug, onMetric };

    // Register all Web Vitals observers
    onCLS((metric) => reportMetric(metric, config));
    onFID((metric) => reportMetric(metric, config));
    onFCP((metric) => reportMetric(metric, config));
    onLCP((metric) => reportMetric(metric, config));
    onTTFB((metric) => reportMetric(metric, config));
    onINP((metric) => reportMetric(metric, config));

    // Log initialization in development
    if (debug || process.env.NODE_ENV === "development") {
      console.log(
        "%c⚡ Web Vitals",
        "font-weight: bold; font-size: 14px; color: #0070f3;",
        "Performance monitoring enabled",
      );
    }
  }, [enabled, debug, onMetric]);

  return null;
}

/**
 * Export individual metric reporters for custom usage
 */
export function reportCLS(onMetric?: (metric: Metric) => void) {
  onCLS((metric) => reportMetric(metric, { enabled: true, onMetric }));
}

export function reportFID(onMetric?: (metric: Metric) => void) {
  onFID((metric) => reportMetric(metric, { enabled: true, onMetric }));
}

export function reportFCP(onMetric?: (metric: Metric) => void) {
  onFCP((metric) => reportMetric(metric, { enabled: true, onMetric }));
}

export function reportLCP(onMetric?: (metric: Metric) => void) {
  onLCP((metric) => reportMetric(metric, { enabled: true, onMetric }));
}

export function reportTTFB(onMetric?: (metric: Metric) => void) {
  onTTFB((metric) => reportMetric(metric, { enabled: true, onMetric }));
}

export function reportINP(onMetric?: (metric: Metric) => void) {
  onINP((metric) => reportMetric(metric, { enabled: true, onMetric }));
}
