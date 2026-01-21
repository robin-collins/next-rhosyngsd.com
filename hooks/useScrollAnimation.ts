"use client";

import { useEffect, useRef } from "react";

interface ScrollAnimationOptions {
  rootMargin?: string;
  threshold?: number;
  once?: boolean;
}

/**
 * Hook to add scroll-triggered animations using Intersection Observer.
 *
 * Usage:
 * ```tsx
 * function MyComponent() {
 *   const ref = useScrollAnimation<HTMLDivElement>();
 *   return <div ref={ref} className="fade-in">Content</div>;
 * }
 * ```
 *
 * Available CSS classes (defined in globals.css):
 * - .fade-in - Fade up from below
 * - .fade-in-left - Fade in from left
 * - .fade-in-right - Fade in from right
 *
 * The hook adds .visible class when element enters viewport.
 */
export function useScrollAnimation<T extends HTMLElement = HTMLDivElement>(
  options: ScrollAnimationOptions = {},
) {
  const {
    rootMargin = "0px 0px -100px 0px",
    threshold = 0.1,
    once = true,
  } = options;

  const ref = useRef<T>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // SSR safety check
    if (typeof IntersectionObserver === "undefined") {
      element.classList.add("visible");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            if (once) {
              observer.unobserve(entry.target);
            }
          } else if (!once) {
            entry.target.classList.remove("visible");
          }
        });
      },
      { rootMargin, threshold },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [rootMargin, threshold, once]);

  return ref;
}

/**
 * Provider component that automatically observes all children with
 * fade-in classes. Use this to wrap sections for automatic animations.
 *
 * Usage:
 * ```tsx
 * <ScrollAnimationProvider>
 *   <div className="fade-in">This will animate</div>
 *   <div className="fade-in-left">This too</div>
 * </ScrollAnimationProvider>
 * ```
 */
export function useScrollAnimationObserver(
  containerRef: React.RefObject<HTMLElement | null>,
  options: ScrollAnimationOptions = {},
) {
  const {
    rootMargin = "0px 0px -100px 0px",
    threshold = 0.1,
    once = true,
  } = options;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // SSR safety check
    if (typeof IntersectionObserver === "undefined") {
      container
        .querySelectorAll(".fade-in, .fade-in-left, .fade-in-right")
        .forEach((el) => el.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            if (once) {
              observer.unobserve(entry.target);
            }
          } else if (!once) {
            entry.target.classList.remove("visible");
          }
        });
      },
      { rootMargin, threshold },
    );

    // Observe all animated elements within the container
    container
      .querySelectorAll(".fade-in, .fade-in-left, .fade-in-right")
      .forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
    };
  }, [containerRef, rootMargin, threshold, once]);
}

export default useScrollAnimation;
