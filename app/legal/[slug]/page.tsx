import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPayloadHMR } from "@payloadcms/next/utilities";
import config from "@payload-config";
import LegalPageLayout from "@/components/legal/LegalPageLayout";
import RichTextContent from "@/components/legal/RichTextContent";
import { extractTableOfContents } from "@/lib/utils/richtext";
import type { LexicalContent } from "@/lib/utils/richtext";

interface LegalPageProps {
  params: Promise<{
    slug: string;
  }>;
}

/**
 * Fetch legal page data from PayloadCMS
 */
async function getLegalPage(slug: string) {
  try {
    const payload = await getPayloadHMR({ config });

    const { docs } = await payload.find({
      collection: "legal-pages",
      where: {
        slug: { equals: slug },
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
    console.error("[Legal Page] Error fetching legal page:", error);
    return null;
  }
}

/**
 * Generate static paths for all legal pages
 * This enables Static Site Generation (SSG)
 */
export async function generateStaticParams() {
  try {
    const payload = await getPayloadHMR({ config });

    const { docs } = await payload.find({
      collection: "legal-pages",
      limit: 100,
    });

    return docs.map((doc) => ({
      slug: doc.slug as string,
    }));
  } catch (error) {
    console.error("[Legal Page] Error generating static params:", error);
    // Return empty array if PayloadCMS isn't set up yet
    return [];
  }
}

/**
 * Generate metadata for SEO
 */
export async function generateMetadata({
  params,
}: LegalPageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = await getLegalPage(slug);

  if (!page) {
    return {
      title: "Legal Page Not Found",
      description: "The requested legal page could not be found.",
    };
  }

  return {
    title: page.seo.title || page.title,
    description:
      page.seo.description || `${page.title} - Rhosyn German Shepherds`,
    openGraph: {
      title: page.seo.title || page.title,
      description:
        page.seo.description || `${page.title} - Rhosyn German Shepherds`,
      type: "website",
    },
  };
}

/**
 * Legal page component with SSG
 * Renders legal content from PayloadCMS with consistent styling
 */
export default async function LegalPage({ params }: LegalPageProps) {
  const { slug } = await params;
  const page = await getLegalPage(slug);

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
