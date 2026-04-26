/**
 * PDF Pedigree Export
 * GET /api/pedigree/[slug]/pdf
 *
 * Builds the PDF by calling the main /api/pedigree/[slug] and
 * /api/linebreeding/[slug] endpoints internally, then renders via
 * @react-pdf/renderer. Photos are fetched from PayloadCMS and
 * passed in as an absolute-URL map keyed by dog name.
 */

import { NextRequest, NextResponse } from "next/server";
import { renderToStream } from "@react-pdf/renderer";
import type { PedigreeResponse } from "@/lib/schemas/dog";
import type { LinebreedingAnalysis } from "@/lib/linebreeding";
import { PedigreePDF } from "@/lib/pdf/PedigreePDF";
import { getDogPhotos, getPrimaryPhotosByDogNames } from "@/lib/dog-photos";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;
    const origin = new URL(request.url).origin;

    const [pedigreeRes, linebreedingRes] = await Promise.all([
      fetch(`${origin}/api/pedigree/${slug}`, { cache: "no-store" }),
      fetch(
        `${origin}/api/linebreeding/${encodeURIComponent(slug.replace(/-/g, " "))}`,
        { cache: "no-store" },
      ),
    ]);

    if (!pedigreeRes.ok) {
      return NextResponse.json(
        { error: "Dog not found or pedigree unavailable" },
        { status: pedigreeRes.status === 404 ? 404 : 500 },
      );
    }

    const pedigreeData = (await pedigreeRes.json()) as PedigreeResponse;

    const linebreedingAnalysis: LinebreedingAnalysis = linebreedingRes.ok
      ? ((await linebreedingRes.json()) as LinebreedingAnalysis)
      : {
          coi_percentage: 0,
          coi_classification: "No inbreeding detected",
          common_ancestors: [],
          summary: "None detected",
        };

    // Fetch photos for target + gen 1-3 ancestors
    const ancestorNames = pedigreeData.ancestors
      .filter((a) => a.gen <= 3)
      .map((a) => a.name);
    const [targetPhotos, ancestorPhotos] = await Promise.all([
      getDogPhotos(pedigreeData.target.name),
      getPrimaryPhotosByDogNames(ancestorNames),
    ]);

    // Build absolute-URL map keyed by dog name for the PDF renderer.
    // react-pdf needs absolute URLs (or data URIs) — relative paths don't
    // resolve inside the PDF rendering context.
    const absolutize = (url: string | undefined | null): string | undefined => {
      if (!url) return undefined;
      if (url.startsWith("http")) return url;
      return `${origin}${url.startsWith("/") ? url : `/${url}`}`;
    };

    const photoMap: Record<string, string> = {};
    const targetHero = targetPhotos[0];
    if (targetHero) {
      const src =
        targetHero.fullsizeUrl || targetHero.carouselUrl || targetHero.url;
      const abs = absolutize(src);
      if (abs) photoMap[pedigreeData.target.name] = abs;
    }
    for (const [name, photo] of ancestorPhotos.entries()) {
      const src = photo.thumbnailUrl || photo.carouselUrl || photo.url;
      const abs = absolutize(src);
      if (abs) photoMap[name] = abs;
    }

    const pdfStream = await renderToStream(
      <PedigreePDF
        pedigree={pedigreeData}
        linebreeding={linebreedingAnalysis}
        photos={photoMap}
      />,
    );

    const chunks: Buffer[] = [];
    for await (const chunk of pdfStream) {
      chunks.push(Buffer.from(chunk));
    }
    const pdfBuffer = Buffer.concat(chunks);

    const filename = `${slug}-pedigree.pdf`;
    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    console.error("[API] Error generating PDF:", error);
    return NextResponse.json(
      { error: "Failed to generate PDF" },
      { status: 500 },
    );
  }
}
