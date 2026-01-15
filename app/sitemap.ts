/**
 * XML Sitemap for rhosyngsd.com
 *
 * Generates a comprehensive sitemap for SEO purposes including:
 * - Static pages (home, about, faq, etc.)
 * - Dynamic dog profiles from database (~53,000 records)
 * - Pedigree pages for all dogs
 * - Articles from PayloadCMS
 * - News articles from PayloadCMS
 * - Encyclopedia terms from PayloadCMS
 * - Legal pages from PayloadCMS
 *
 * Note: With ~53,000 dog records, this generates ~106,000+ URLs.
 * Google recommends max 50,000 URLs per sitemap file. For production,
 * consider implementing a sitemap index with multiple sitemap files:
 * - sitemap-static.xml (static pages)
 * - sitemap-dogs-1.xml, sitemap-dogs-2.xml, etc. (dogs in batches)
 * - sitemap-content.xml (articles, news, encyclopedia)
 *
 * See: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
 */

import { MetadataRoute } from "next";
import { query } from "@/lib/db";
import { getPayloadHMR } from "@payloadcms/next/utilities";
import config from "@payload-config";
import { slugify } from "@/lib/slugify";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://rhosyngsd.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const urls: MetadataRoute.Sitemap = [];

  // ============================================================================
  // STATIC PAGES
  // ============================================================================

  // High priority static pages
  urls.push({
    url: `${BASE_URL}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 1.0,
  });

  urls.push({
    url: `${BASE_URL}/about`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.8,
  });

  urls.push({
    url: `${BASE_URL}/stud-dogs`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.9,
  });

  urls.push({
    url: `${BASE_URL}/females`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.9,
  });

  urls.push({
    url: `${BASE_URL}/for-sale`,
    lastModified: new Date(),
    changeFrequency: "daily",
    priority: 0.9,
  });

  urls.push({
    url: `${BASE_URL}/excellent`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.7,
  });

  urls.push({
    url: `${BASE_URL}/faq`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.7,
  });

  urls.push({
    url: `${BASE_URL}/articles`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.8,
  });

  urls.push({
    url: `${BASE_URL}/news`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  });

  urls.push({
    url: `${BASE_URL}/encyclopedia`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.7,
  });

  urls.push({
    url: `${BASE_URL}/search`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.6,
  });

  urls.push({
    url: `${BASE_URL}/legal`,
    lastModified: new Date(),
    changeFrequency: "yearly",
    priority: 0.3,
  });

  urls.push({
    url: `${BASE_URL}/legal/terms`,
    lastModified: new Date(),
    changeFrequency: "yearly",
    priority: 0.3,
  });

  urls.push({
    url: `${BASE_URL}/legal/privacy`,
    lastModified: new Date(),
    changeFrequency: "yearly",
    priority: 0.3,
  });

  urls.push({
    url: `${BASE_URL}/legal/cookies`,
    lastModified: new Date(),
    changeFrequency: "yearly",
    priority: 0.3,
  });

  // ============================================================================
  // DYNAMIC DOG PROFILES & PEDIGREES
  // ============================================================================

  try {
    // Fetch all activated dogs for profile pages
    // Note: We fetch all dogs since we have 53k records, but we'll batch them
    // to avoid memory issues. For production, you might want to implement
    // a sitemap index with multiple sitemaps.
    const dogSql = `
      SELECT
        name,
        updated_at
      FROM dogs
      WHERE activated = TRUE
      ORDER BY updated_at DESC
    `;

    const dogs = await query<{ name: string; updated_at: Date }>(dogSql);

    console.log(`[Sitemap] Fetched ${dogs.length} dogs`);

    // Add dog profile pages
    for (const dog of dogs) {
      const slug = slugify(dog.name);
      urls.push({
        url: `${BASE_URL}/dogs/${slug}`,
        lastModified: dog.updated_at || new Date(),
        changeFrequency: "monthly",
        priority: 0.8,
      });

      // Add pedigree pages for each dog
      urls.push({
        url: `${BASE_URL}/pedigree/${slug}`,
        lastModified: dog.updated_at || new Date(),
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  } catch (error) {
    console.error("[Sitemap] Error fetching dogs:", error);
  }

  // ============================================================================
  // ARTICLES FROM PAYLOADCMS
  // ============================================================================

  try {
    const payload = await getPayloadHMR({ config });

    const { docs: articles } = await payload.find({
      collection: "articles",
      where: {
        status: { equals: "published" },
      },
      limit: 1000,
      sort: "-publishedAt",
    });

    console.log(`[Sitemap] Fetched ${articles.length} articles`);

    for (const article of articles) {
      urls.push({
        url: `${BASE_URL}/articles/${article.slug}`,
        lastModified: new Date(
          article.updatedAt || article.publishedAt || article.createdAt,
        ),
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  } catch (error) {
    console.error("[Sitemap] Error fetching articles:", error);
    // Continue even if PayloadCMS is not configured yet
  }

  // ============================================================================
  // NEWS ARTICLES FROM PAYLOADCMS
  // ============================================================================

  try {
    const payload = await getPayloadHMR({ config });

    const { docs: newsArticles } = await payload.find({
      collection: "news",
      where: {
        status: { equals: "published" },
      },
      limit: 1000,
      sort: "-publishedAt",
    });

    console.log(`[Sitemap] Fetched ${newsArticles.length} news articles`);

    for (const news of newsArticles) {
      urls.push({
        url: `${BASE_URL}/news/${news.slug}`,
        lastModified: new Date(
          news.updatedAt || news.publishedAt || news.createdAt,
        ),
        changeFrequency: "yearly",
        priority: 0.5,
      });
    }
  } catch (error) {
    console.error("[Sitemap] Error fetching news:", error);
    // Continue even if PayloadCMS is not configured yet
  }

  // ============================================================================
  // ENCYCLOPEDIA TERMS FROM PAYLOADCMS
  // ============================================================================

  try {
    const payload = await getPayloadHMR({ config });

    const { docs: encyclopediaTerms } = await payload.find({
      collection: "encyclopedia",
      where: {
        active: { equals: true },
      },
      limit: 1000,
      sort: "term",
    });

    console.log(
      `[Sitemap] Fetched ${encyclopediaTerms.length} encyclopedia terms`,
    );

    for (const term of encyclopediaTerms) {
      const slug = slugify(term.term);
      urls.push({
        url: `${BASE_URL}/encyclopedia/${slug}`,
        lastModified: new Date(term.updatedAt || term.createdAt),
        changeFrequency: "yearly",
        priority: 0.4,
      });
    }
  } catch (error) {
    console.error("[Sitemap] Error fetching encyclopedia terms:", error);
    // Continue even if PayloadCMS is not configured yet
  }

  // ============================================================================
  // LEGAL PAGES FROM PAYLOADCMS
  // ============================================================================

  try {
    const payload = await getPayloadHMR({ config });

    const { docs: legalPages } = await payload.find({
      collection: "legal-pages",
      limit: 100,
    });

    console.log(`[Sitemap] Fetched ${legalPages.length} legal pages`);

    for (const page of legalPages) {
      urls.push({
        url: `${BASE_URL}/legal/${page.slug}`,
        lastModified: new Date(page.updatedAt || page.createdAt),
        changeFrequency: "yearly",
        priority: 0.3,
      });
    }
  } catch (error) {
    console.error("[Sitemap] Error fetching legal pages:", error);
    // Continue even if PayloadCMS is not configured yet
  }

  console.log(`[Sitemap] Generated sitemap with ${urls.length} URLs`);

  return urls;
}
