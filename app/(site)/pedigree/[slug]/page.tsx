import type { Metadata } from "next";
import Script from "next/script";
import Link from "next/link";
import PedigreeViewerDynamic from "@/components/pedigree/PedigreeViewerDynamic";
import LinebreedingReportDynamic from "@/components/linebreeding/LinebreedingReportDynamic";

interface PedigreePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: PedigreePageProps): Promise<Metadata> {
  const { slug } = await params;
  const dogName = slug.replace(/-/g, " ");

  const title = `Pedigree - ${dogName}`;
  const description = `Interactive 5-generation pedigree with linebreeding analysis for ${dogName}. View ancestry, common ancestors, and coefficient of inbreeding (COI).`;

  return {
    title,
    description,
    keywords: [
      "German Shepherd pedigree",
      dogName,
      "linebreeding",
      "coefficient of inbreeding",
      "ancestry",
      "5-generation pedigree",
      "Rhosyn",
    ],
    openGraph: {
      title,
      description,
      type: "website",
      url: `https://rhosyngsd.com/pedigree/${slug}`,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function PedigreePage({ params }: PedigreePageProps) {
  const { slug } = await params;
  const dogName = slug.replace(/-/g, " ");

  // Breadcrumb structured data
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://rhosyngsd.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Dogs",
        item: `https://rhosyngsd.com/dogs/${slug}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: `Pedigree - ${dogName}`,
        item: `https://rhosyngsd.com/pedigree/${slug}`,
      },
    ],
  };

  return (
    <div className="bg-cream-light min-h-screen px-4 py-12 md:px-8 md:py-16">
      {/* JSON-LD Structured Data */}
      <Script
        id="breadcrumb-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <div className="container mx-auto" style={{ maxWidth: "1600px" }}>
        {/* Page header */}
        <div className="mb-8">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div className="section-label">Pedigree Analysis</div>
            <Link
              href={`/api/pedigree/${slug}/pdf`}
              target="_blank"
              className="bg-rhosyn-red hover:bg-rhosyn-crimson inline-flex items-center gap-2 rounded-lg px-4 py-2 font-medium text-white transition-colors duration-200"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              Download PDF
            </Link>
          </div>
          <h1 className="font-display text-h2 text-gsd-black mb-3">
            {dogName}
          </h1>
          <p className="text-text-secondary max-w-3xl text-base md:text-lg">
            Interactive 5-generation pedigree with linebreeding coefficient
            analysis. Click on any ancestor to view their detailed profile.
          </p>
        </div>

        {/* Pedigree viewer component (dynamically loaded) */}
        <PedigreeViewerDynamic slug={slug} />

        {/* Linebreeding Analysis Section (dynamically loaded) */}
        <div className="mt-12 border-t-2 border-[var(--rhosyn-red)] pt-12">
          <LinebreedingReportDynamic dogName={dogName} />
        </div>

        {/* Information panel */}
        <div className="mt-12 rounded-lg border border-gray-200 bg-white p-6 text-sm text-gray-600">
          <h3 className="mb-3 font-semibold text-gray-900">
            About Pedigree Analysis
          </h3>
          <div className="space-y-2">
            <p>
              This pedigree chart shows up to 5 generations of ancestors. Common
              ancestors appearing multiple times in the pedigree are highlighted
              with a gold &quot;LB&quot; badge (indicating linebreeding).
            </p>
            <p>
              <strong>Path notation:</strong> &apos;S&apos; represents the sire
              (father) line, &apos;D&apos; represents the dam (mother) line. For
              example, &apos;SSD&apos; means &quot;sire&apos;s sire&apos;s
              dam&quot; (paternal great-grandmother on the sire&apos;s side).
            </p>
            <p>
              <strong>Health scores:</strong> HD = Hip Dysplasia, ED = Elbow
              Dysplasia. Lower scores indicate better joint health.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
