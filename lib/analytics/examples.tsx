/**
 * Analytics Integration Examples
 *
 * This file contains practical examples of how to integrate Umami analytics
 * throughout the Rhosyn German Shepherds website.
 */

"use client";

import { useEffect } from "react";
import {
  trackEvent,
  trackDogProfile,
  trackSearch,
  trackContactForm,
  trackLink,
  AnalyticsEvents,
} from "./index";

interface DogProfile {
  id: string;
  name: string;
  is_stud_dog: boolean;
  is_female: boolean;
  birth_date?: string | Date;
  country?: string;
}

/**
 * Example 1: Track Dog Profile Views
 *
 * Track when users view a dog's profile page, including metadata
 * about the dog for better analytics insights.
 */
export function DogProfilePageExample({ dog }: { dog: DogProfile }) {
  useEffect(() => {
    // Track profile view with dog metadata
    trackDogProfile(dog.id, dog.name, {
      isStudDog: dog.is_stud_dog,
      isFemale: dog.is_female,
      birthYear: dog.birth_date
        ? new Date(dog.birth_date).getFullYear()
        : undefined,
      country: dog.country,
    });
  }, [
    dog.id,
    dog.name,
    dog.is_stud_dog,
    dog.is_female,
    dog.birth_date,
    dog.country,
  ]);

  return (
    <div>
      <h1>{dog.name}</h1>
      {/* Dog profile content */}
    </div>
  );
}

/**
 * Example 2: Track Pedigree Interactions
 *
 * Track when users expand pedigree trees to see which generations
 * are most interesting to visitors.
 */
export function PedigreeTreeExample({ dogId }: { dogId: string }) {
  const handleExpand = (generation: number) => {
    trackEvent(AnalyticsEvents.DOG_PEDIGREE_EXPAND, {
      dogId,
      generation,
      timestamp: Date.now(),
    });

    // Expand the pedigree...
  };

  return (
    <div>
      <button onClick={() => handleExpand(3)}>Expand Generation 3</button>
      <button onClick={() => handleExpand(4)}>Expand Generation 4</button>
      <button onClick={() => handleExpand(5)}>Expand Generation 5</button>
    </div>
  );
}

/**
 * Example 3: Track Linebreeding Calculations
 *
 * Track when users view linebreeding analysis to understand
 * which features are most valuable.
 */
export function LinebreedingAnalysisExample({
  dogId,
  coefficient,
}: {
  dogId: string;
  coefficient: number;
}) {
  useEffect(() => {
    trackEvent(AnalyticsEvents.DOG_LINEBREEDING_VIEW, {
      dogId,
      coefficient: coefficient.toFixed(2),
      highCoefficient: coefficient > 10 ? "yes" : "no",
    });
  }, [dogId, coefficient]);

  return (
    <div>
      <h2>Linebreeding Analysis</h2>
      <p>Coefficient: {coefficient}%</p>
    </div>
  );
}

interface SearchFilters {
  country?: string;
  sex?: string;
  isStudDog?: boolean;
  [key: string]: string | boolean | undefined;
}

/**
 * Example 4: Track Search Queries
 *
 * Track user searches to understand what visitors are looking for
 * and improve search functionality.
 */
export function SearchFormExample() {
  const handleSearch = async (query: string, filters: SearchFilters) => {
    // Perform search
    const results = await searchDogs(query, filters);

    // Track the search with results count
    trackSearch(query, filters, results.length);

    return results;
  };

  const handleFilterChange = (filterName: string, value: string | boolean) => {
    trackEvent(AnalyticsEvents.SEARCH_FILTER_APPLY, {
      filter: filterName,
      value: String(value),
    });
  };

  return (
    <div>
      <input
        type="text"
        placeholder="Search dogs..."
        onChange={(e) => handleSearch(e.target.value, {})}
      />
      <select onChange={(e) => handleFilterChange("country", e.target.value)}>
        <option value="">All Countries</option>
        <option value="DE">Germany</option>
        <option value="US">United States</option>
      </select>
    </div>
  );
}

// Mock search function for examples
// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function searchDogs(_query: string, _filters: SearchFilters) {
  return [];
}

/**
 * Example 5: Track Contact Form Interactions
 *
 * Track the contact form journey from view to successful submission.
 */
export function ContactFormExample() {
  useEffect(() => {
    // Track when user views the contact form
    trackContactForm("view");
  }, []);

  const handleSubmit = async (formData: FormData) => {
    const inquiryType = formData.get("inquiryType") as string;

    // Track submission attempt
    trackContactForm("submit", {
      inquiryType,
      hasPhone: formData.get("phone") ? "yes" : "no",
    });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        // Track successful submission
        trackContactForm("success", {
          inquiryType,
        });
      }
    } catch (error) {
      console.error("Failed to submit contact form:", error);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit(new FormData(e.currentTarget));
      }}
    >
      <select name="inquiryType">
        <option value="puppy">Puppy Inquiry</option>
        <option value="stud">Stud Service</option>
        <option value="general">General Question</option>
      </select>
      <input type="text" name="name" placeholder="Your Name" required />
      <input type="email" name="email" placeholder="Your Email" required />
      <input type="tel" name="phone" placeholder="Phone (optional)" />
      <textarea name="message" placeholder="Your Message" required />
      <button type="submit">Send Message</button>
    </form>
  );
}

/**
 * Example 6: Track Navigation Events
 *
 * Track menu interactions and navigation patterns.
 */
export function NavigationMenuExample() {
  const handleMenuToggle = (isOpen: boolean) => {
    if (isOpen) {
      trackEvent(AnalyticsEvents.MENU_OPEN, {
        device: window.innerWidth < 768 ? "mobile" : "desktop",
      });
    }
  };

  const handleExternalLink = (url: string, label: string) => {
    trackLink(AnalyticsEvents.EXTERNAL_LINK_CLICK, url, {
      label,
      destination: new URL(url).hostname,
    });
  };

  return (
    <nav>
      <button onClick={() => handleMenuToggle(true)}>Menu</button>
      <a
        href="https://example.com"
        onClick={() =>
          handleExternalLink("https://example.com", "Partner Site")
        }
      >
        Partner Site
      </a>
    </nav>
  );
}

interface Article {
  id: string;
  title: string;
  category: string;
  content: string;
}

/**
 * Example 7: Track Content Engagement
 *
 * Track article views and sharing to understand content performance.
 */
export function ArticlePageExample({ article }: { article: Article }) {
  useEffect(() => {
    trackEvent(AnalyticsEvents.ARTICLE_VIEW, {
      articleId: article.id,
      title: article.title,
      category: article.category,
    });
  }, [article.id, article.title, article.category]);

  const handleShare = (platform: string) => {
    trackEvent(AnalyticsEvents.ARTICLE_SHARE, {
      articleId: article.id,
      platform,
    });
  };

  return (
    <article>
      <h1>{article.title}</h1>
      <div>{article.content}</div>
      <button onClick={() => handleShare("facebook")}>Share on Facebook</button>
      <button onClick={() => handleShare("twitter")}>Share on Twitter</button>
    </article>
  );
}

/**
 * Example 8: Track FAQ Interactions
 *
 * Track which FAQ items are most frequently accessed.
 */
export function FAQItemExample({
  question,
  answer,
}: {
  question: string;
  answer: string;
}) {
  const handleExpand = () => {
    trackEvent(AnalyticsEvents.FAQ_EXPAND, {
      question: question.substring(0, 100), // Truncate for analytics
      length: answer.length,
    });
  };

  return (
    <details>
      <summary onClick={handleExpand}>{question}</summary>
      <p>{answer}</p>
    </details>
  );
}

/**
 * Example 9: Track Newsletter Subscriptions
 *
 * Track newsletter signup conversions from different locations.
 */
export function NewsletterFormExample({ location }: { location: string }) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleSubscribe = async (_email: string) => {
    trackEvent(AnalyticsEvents.NEWSLETTER_SUBSCRIBE, {
      location, // 'footer', 'sidebar', 'popup', etc.
      timestamp: Date.now(),
    });

    // Submit newsletter subscription...
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const email = new FormData(e.currentTarget).get("email") as string;
        handleSubscribe(email);
      }}
    >
      <input type="email" name="email" placeholder="Your email" required />
      <button type="submit">Subscribe</button>
    </form>
  );
}

/**
 * Example 10: Server-Side Page View Tracking
 *
 * For server components, you can track page views in API routes
 * or via client-side effects.
 */
export function ServerComponentPageExample() {
  // In server components, use a client component wrapper
  // or track via API route

  useEffect(() => {
    // Track page view when component mounts
    // This happens automatically with Umami, but you can
    // add custom data here if needed
  }, []);

  return <div>Server-rendered content</div>;
}
