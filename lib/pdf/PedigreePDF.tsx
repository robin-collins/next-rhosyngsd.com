/**
 * PDF Document for Pedigree Export
 *
 * Single-page A4 landscape layout that mirrors the screen/print version:
 *   - Small target photo top-left, name + key details to its right
 *   - 5-column grid below: gen 1 widest → gen 5 narrowest
 *   - Gen 1-3 cells: photo on top, name + details below
 *   - Gen 4-5 cells: text only
 *   - Flush edges, no rounding, minimal padding
 */

import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
} from "@react-pdf/renderer";
import type { PedigreeResponse, PedigreeNode } from "@/lib/schemas/dog";
import type { LinebreedingAnalysis } from "@/lib/linebreeding";

export interface PdfPhoto {
  url: string;
  aspect: number; // width / height
}

interface PedigreePDFProps {
  pedigree: PedigreeResponse;
  linebreeding: LinebreedingAnalysis;
  /** Map of dog name → absolute photo URL (+ aspect ratio for letterboxing) */
  photos?: Record<string, PdfPhoto>;
}

// A4 landscape: 842 × 595 pt. 8mm (~23pt) margins leaves ~796 × 549 usable.
const PAGE_PADDING_X = 20;
const PAGE_PADDING_Y = 18;
const USABLE_H = 595 - PAGE_PADDING_Y * 2; // ≈ 559
const HERO_H = 64;
const HERO_MB = 6;
const GRID_H = USABLE_H - HERO_H - HERO_MB; // ≈ 489

// Column widths as fractions that sum to 1; mirrors the web CSS [4, 3.2, 2.6, 2, 1.6]
const TOTAL_COL_FR = 4 + 3.2 + 2.6 + 2 + 1.6;
const COL_FRS = [4, 3.2, 2.6, 2, 1.6];
const USABLE_W = 842 - PAGE_PADDING_X * 2; // ≈ 802
const colWidth = (i: number) => (USABLE_W * COL_FRS[i]!) / TOTAL_COL_FR;

/** Row span per generation: 2^(5 - gen) of the 32-row base grid */
const GEN_SPAN: Record<number, number> = { 1: 16, 2: 8, 3: 4, 4: 2, 5: 1 };

const ROW_H = GRID_H / 32; // ≈ 15.3 pt per gen-5 row

/** Per-generation photo height (in pt) inside the cell. Mirrors the
 * print-CSS percentages so browser-print and PDF look identical. */
const GEN_PHOTO_H: Record<number, number> = {
  1: GEN_SPAN[1]! * ROW_H * 0.78, // ~191 pt
  2: GEN_SPAN[2]! * ROW_H * 0.75, // ~92 pt
  3: GEN_SPAN[3]! * ROW_H * 0.68, // ~42 pt
  4: 0,
  5: 0,
};

/** Per-generation font size for name */
const GEN_NAME_SIZE: Record<number, number> = {
  1: 8.5,
  2: 7.5,
  3: 6.5,
  4: 6,
  5: 5.5,
};

const styles = StyleSheet.create({
  page: {
    paddingTop: PAGE_PADDING_Y,
    paddingBottom: PAGE_PADDING_Y,
    paddingLeft: PAGE_PADDING_X,
    paddingRight: PAGE_PADDING_X,
    fontFamily: "Helvetica",
    fontSize: 8,
    color: "#000",
  },
  hero: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginBottom: HERO_MB,
    height: HERO_H,
  },
  heroBody: {
    flex: 1,
  },
  heroName: {
    fontSize: 15,
    fontWeight: 700,
    marginBottom: 3,
    lineHeight: 1.05,
  },
  heroMeta: {
    fontSize: 7.5,
    color: "#333",
    lineHeight: 1.25,
  },
  grid: {
    flexDirection: "row",
    height: GRID_H,
    borderTop: "0.5 solid #000",
    borderLeft: "0.5 solid #000",
  },
  col: {
    flexDirection: "column",
  },
  cell: {
    borderRight: "0.5 solid #000",
    borderBottom: "0.5 solid #000",
    backgroundColor: "#fff",
    overflow: "hidden",
    justifyContent: "flex-start",
  },
  photoBox: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  cellText: {
    paddingLeft: 3,
    paddingRight: 3,
    paddingTop: 2,
    paddingBottom: 1,
    flex: 1,
    justifyContent: "flex-start",
  },
  cellName: {
    fontWeight: 700,
    lineHeight: 1.05,
  },
  cellMeta: {
    fontSize: 5.5,
    color: "#555",
    lineHeight: 1.1,
    marginTop: 1,
  },
});

function slotFor(path: string): number {
  let slot = 0;
  for (const c of path) slot = slot * 2 + (c === "D" ? 1 : 0);
  return slot;
}

function AncestorCell({
  node,
  photo,
  width,
  height,
  gen,
}: {
  node: PedigreeNode;
  photo: PdfPhoto | undefined;
  width: number;
  height: number;
  gen: number;
}) {
  const photoH = GEN_PHOTO_H[gen] ?? 0;
  const nameSize = GEN_NAME_SIZE[gen] ?? 6;
  const showPhoto = photoH > 0 && photoH < height - 6 && photo;

  // Fit the photo into the (cell width, photoH) box while preserving its
  // true aspect ratio. Without this, @react-pdf/renderer stretches the
  // pixels to fill any fixed width+height assigned to Image.
  const aspect = photo?.aspect ?? 4 / 3;
  const fitByHeight = photoH * aspect;
  const imgW = Math.min(width, fitByHeight);
  const imgH = imgW / aspect;

  return (
    <View style={[styles.cell, { width, height }]} wrap={false}>
      {showPhoto && (
        <View style={[styles.photoBox, { height: photoH }]}>
          {/* eslint-disable-next-line jsx-a11y/alt-text -- @react-pdf/renderer Image, not HTML img */}
          <Image src={photo.url} style={{ width: imgW, height: imgH }} />
        </View>
      )}
      <View style={styles.cellText}>
        <Text style={[styles.cellName, { fontSize: nameSize }]}>
          {node.name}
        </Text>
        {gen <= 3 && node.titles && (
          <Text style={styles.cellMeta} wrap={false}>
            {node.titles}
          </Text>
        )}
        {gen <= 3 && node.registration_number && (
          <Text style={styles.cellMeta}>{node.registration_number}</Text>
        )}
      </View>
    </View>
  );
}

function EmptyCell({ width, height }: { width: number; height: number }) {
  return <View style={[styles.cell, { width, height }]} />;
}

export const PedigreePDF: React.FC<PedigreePDFProps> = ({
  pedigree,
  photos = {},
}) => {
  const { target, ancestors } = pedigree;

  // bySlot[gen][slot] = node | undefined
  const bySlot: Record<number, Array<PedigreeNode | undefined>> = {};
  for (let gen = 1; gen <= 5; gen++) {
    const count = Math.pow(2, gen);
    bySlot[gen] = Array.from({ length: count }, () => undefined);
  }
  for (const a of ancestors) {
    if (a.gen >= 1 && a.gen <= 5) bySlot[a.gen]![slotFor(a.path)] = a;
  }

  const heroPhoto = photos[target.name];
  const heroAspect = heroPhoto?.aspect ?? 4 / 3;
  const heroImgW = Math.min(HERO_H * heroAspect, 160);
  const heroMetaBits: string[] = [];
  if (target.registration_number) heroMetaBits.push(target.registration_number);
  if (target.sex) heroMetaBits.push(target.sex === "M" ? "Male" : "Female");
  if (target.date_of_birth) {
    const d =
      typeof target.date_of_birth === "string"
        ? new Date(target.date_of_birth)
        : target.date_of_birth;
    heroMetaBits.push(
      d.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    );
  }
  if (target.sire) heroMetaBits.push(`Sire: ${target.sire}`);
  if (target.dam) heroMetaBits.push(`Dam: ${target.dam}`);

  return (
    <Document>
      <Page size="A4" orientation="landscape" style={styles.page}>
        {/* Hero */}
        <View style={styles.hero}>
          {heroPhoto && (
            // eslint-disable-next-line jsx-a11y/alt-text -- @react-pdf/renderer Image
            <Image
              src={heroPhoto.url}
              style={{ width: heroImgW, height: HERO_H }}
            />
          )}
          <View style={styles.heroBody}>
            <Text style={styles.heroName}>
              {target.titles
                ? `${target.titles} ${target.name}`
                : target.name}
            </Text>
            {heroMetaBits.length > 0 && (
              <Text style={styles.heroMeta}>{heroMetaBits.join(" · ")}</Text>
            )}
          </View>
        </View>

        {/* 5-column grid */}
        <View style={styles.grid}>
          {[1, 2, 3, 4, 5].map((gen) => {
            const w = colWidth(gen - 1);
            const cellH = GEN_SPAN[gen]! * ROW_H;
            return (
              <View key={`col-${gen}`} style={[styles.col, { width: w }]}>
                {bySlot[gen]!.map((node, slot) =>
                  node ? (
                    <AncestorCell
                      key={`${gen}-${slot}-${node.id}`}
                      node={node}
                      photo={photos[node.name]}
                      width={w}
                      height={cellH}
                      gen={gen}
                    />
                  ) : (
                    <EmptyCell
                      key={`${gen}-${slot}-empty`}
                      width={w}
                      height={cellH}
                    />
                  ),
                )}
              </View>
            );
          })}
        </View>
      </Page>
    </Document>
  );
};
