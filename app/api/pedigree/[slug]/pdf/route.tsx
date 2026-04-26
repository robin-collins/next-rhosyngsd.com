/**
 * PDF Pedigree Export
 * GET /api/pedigree/[slug]/pdf
 *
 * Builds the PDF by calling the main /api/pedigree/[slug] and
 * /api/linebreeding/[slug] endpoints internally, then renders via
 * @react-pdf/renderer. This keeps the SQL in one place and avoids
 * the drift we hit previously when this route had its own copy.
 */

import { NextRequest, NextResponse } from "next/server";
import { renderToStream } from "@react-pdf/renderer";
import type { PedigreeResponse } from "@/lib/schemas/dog";
import type { LinebreedingAnalysis } from "@/lib/linebreeding";
import { PedigreePDF } from "@/lib/pdf/PedigreePDF";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;

    // Derive origin from the incoming request so this works in any env
    const origin = new URL(request.url).origin;

    const [pedigreeRes, linebreedingRes] = await Promise.all([
      fetch(`${origin}/api/pedigree/${slug}`, { cache: "no-store" }),
      fetch(`${origin}/api/linebreeding/${encodeURIComponent(slug.replace(/-/g, " "))}`, {
        cache: "no-store",
      }),
    ]);

    if (!pedigreeRes.ok) {
      return NextResponse.json(
        { error: "Dog not found or pedigree unavailable" },
        { status: pedigreeRes.status === 404 ? 404 : 500 },
      );
    }

    const pedigreeData = (await pedigreeRes.json()) as PedigreeResponse;

    // Linebreeding is optional — if it fails, render the PDF with an empty
    // analysis rather than erroring the whole download.
    const linebreedingAnalysis: LinebreedingAnalysis = linebreedingRes.ok
      ? ((await linebreedingRes.json()) as LinebreedingAnalysis)
      : {
          coi_percentage: 0,
          coi_classification: "No inbreeding detected",
          common_ancestors: [],
          summary: "None detected",
        };

    const pdfStream = await renderToStream(
      <PedigreePDF
        pedigree={pedigreeData}
        linebreeding={linebreedingAnalysis}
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
