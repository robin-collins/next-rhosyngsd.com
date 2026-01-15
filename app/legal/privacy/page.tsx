import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPayloadHMR } from "@payloadcms/next/utilities";
import config from "@payload-config";
import LegalPageLayout from "@/components/legal/LegalPageLayout";
import RichTextContent from "@/components/legal/RichTextContent";
import { extractTableOfContents } from "@/lib/utils/richtext";
import type { LexicalContent } from "@/lib/utils/richtext";

/**
 * Fetch Privacy Policy page from PayloadCMS
 */
async function getPrivacyPage() {
  try {
    const payload = await getPayloadHMR({ config });

    const { docs } = await payload.find({
      collection: "legal-pages",
      where: {
        type: { equals: "privacy" },
      },
      limit: 1,
    });

    if (docs.length === 0) {
      return null;
    }

    const doc = docs[0];

    if (!doc) {
      return null;
    }

    return {
      id: doc.id,
      slug: doc.slug,
      title: doc.title,
      type: doc.type,
      content: doc.content as LexicalContent,
      effectiveDate: doc.effectiveDate,
      updatedAt: doc.updatedAt,
      createdAt: doc.createdAt,
      seo: {
        title: doc.seo?.title || doc.title,
        description: doc.seo?.description || null,
      },
    };
  } catch (error) {
    console.error("[Privacy Page] Error fetching privacy page:", error);
    return null;
  }
}

/**
 * Generate metadata for SEO
 */
export async function generateMetadata(): Promise<Metadata> {
  const page = await getPrivacyPage();

  if (!page) {
    return {
      title: "Privacy Policy",
      description: "Privacy Policy - Rhosyn German Shepherds",
    };
  }

  return {
    title: page.seo.title || page.title,
    description:
      page.seo.description ||
      "Privacy Policy for Rhosyn German Shepherds website and services.",
    openGraph: {
      title: page.seo.title || page.title,
      description:
        page.seo.description ||
        "Privacy Policy for Rhosyn German Shepherds website and services.",
      type: "website",
    },
  };
}

/**
 * Privacy Policy page
 * Statically generated from PayloadCMS
 */
export default async function PrivacyPage() {
  const page = await getPrivacyPage();

  // Show 404 if page not found
  if (!page) {
    notFound();
  }

  // Extract table of contents from content
  const tableOfContents = extractTableOfContents(page.content);

  return (
    <LegalPageLayout
      title={page.title}
      effectiveDate={page.effectiveDate}
      lastUpdated={page.updatedAt}
      tableOfContents={tableOfContents}
    >
      <RichTextContent content={page.content} />
    </LegalPageLayout>
  );
}

/**
 * Enable static generation with revalidation
 * Revalidate every 24 hours to pick up content changes
 */
export const revalidate = 86400; // 24 hours
