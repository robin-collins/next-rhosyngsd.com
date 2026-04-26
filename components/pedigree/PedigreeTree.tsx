import Link from "next/link";
import Image from "next/image";
import type { PedigreeNode } from "@/lib/schemas/dog";
import type { DogPhotoData } from "@/lib/dog-photos";

interface PedigreeTreeProps {
  ancestors: PedigreeNode[];
  photos: Map<string, DogPhotoData>;
  commonAncestorNames: Set<string>;
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Number of base rows each generation cell spans (gen N spans 2^(5-N)). */
const GEN_SPAN: Record<number, number> = { 1: 16, 2: 8, 3: 4, 4: 2, 5: 1 };

/** Does this generation render a photo? */
const GEN_HAS_IMAGE: Record<number, boolean> = {
  1: true,
  2: true,
  3: true,
  4: false,
  5: false,
};

/**
 * Progressive column widths — fractional ratios (sum = 1).
 * Gen 1 widest (image-first layout), then narrowing through gen 5.
 */
const COL_FR = [4, 3.2, 2.6, 2, 1.6]; // ≈ 30% / 24% / 19% / 15% / 12%

function slotFor(path: string): number {
  let slot = 0;
  for (const c of path) slot = slot * 2 + (c === "D" ? 1 : 0);
  return slot;
}

interface CellProps {
  node: PedigreeNode;
  photo: DogPhotoData | undefined;
  isCommon: boolean;
  gen: number;
}

function AncestorCell({ node, photo, isCommon, gen }: CellProps) {
  const slug = slugify(node.name);
  const hasImage = GEN_HAS_IMAGE[gen];
  const photoSrc = photo?.thumbnailUrl || photo?.url;

  return (
    <div
      className={`group border-hairline bg-warm-white hover:border-rhosyn-red/40 flex h-full min-h-0 flex-col overflow-hidden rounded-md border shadow-[0_1px_2px_rgba(13,13,13,0.04)] transition-colors ${isCommon ? "ring-gold ring-1 ring-offset-0" : ""}`}
    >
      {hasImage && (
        <Link
          href={`/dogs/${slug}`}
          className="bg-soft-gray relative block flex-none self-center overflow-hidden"
          style={{
            aspectRatio: "4 / 3",
            width: gen === 1 ? "100%" : gen === 2 ? "80%" : "33%",
          }}
          aria-label={`${node.name} — profile`}
        >
          {photoSrc ? (
            <Image
              src={photoSrc}
              alt=""
              fill
              sizes={
                gen === 1
                  ? "(max-width: 1024px) 30vw, 420px"
                  : gen === 2
                    ? "(max-width: 1024px) 20vw, 260px"
                    : "(max-width: 1024px) 7vw, 90px"
              }
              className="object-cover object-center"
            />
          ) : (
            <Image
              src="/icons/animal-image-placeholder.svg"
              alt=""
              fill
              sizes="200px"
              className="object-contain object-center p-2 opacity-40"
            />
          )}
        </Link>
      )}
      <div
        className={`flex min-w-0 flex-1 flex-col justify-center overflow-hidden px-3 py-2 leading-tight ${!hasImage ? "items-center text-center" : ""}`}
      >
        <Link
          href={`/dogs/${slug}`}
          className={`font-display text-rhosyn-red hover:text-rhosyn-crimson w-full truncate font-semibold ${
            gen === 1
              ? "text-[15px]"
              : gen === 2
                ? "text-[13px]"
                : gen === 3
                  ? "text-[11.5px]"
                  : gen === 4
                    ? "text-[10.5px]"
                    : "text-[9.5px]"
          }`}
          title={node.name}
        >
          {node.name}
        </Link>
        {gen <= 3 && node.titles && (
          <div
            className={`text-text-secondary mt-0.5 w-full truncate ${gen === 1 ? "text-[11px]" : "text-[10px]"}`}
            title={node.titles}
          >
            {node.titles}
          </div>
        )}
        {gen <= 3 && node.registration_number && (
          <div
            className={`text-text-muted mt-0.5 w-full truncate font-mono ${gen === 1 ? "text-[10.5px]" : "text-[9.5px]"}`}
          >
            {node.registration_number}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * 5-generation pedigree on a rigid grid.
 *
 * 32 base rows; each gen N cell spans 2^(5-N) rows. Cells are sized to
 * content (align-self: start) so they don't balloon to fill their row
 * span — this keeps the tree compact while preserving the canonical
 * adjacency metaphor: each gen N cell sits at the top of its row span,
 * immediately next to its two children in gen N+1.
 */
export function PedigreeTree({
  ancestors,
  photos,
  commonAncestorNames,
}: PedigreeTreeProps) {
  const byKey = new Map<string, PedigreeNode>();
  for (const a of ancestors) {
    if (a.gen >= 1 && a.gen <= 5) {
      byKey.set(`${a.gen}:${slotFor(a.path)}`, a);
    }
  }

  const cells: Array<{ gen: number; slot: number; node: PedigreeNode }> = [];
  for (let gen = 1; gen <= 5; gen++) {
    const slots = Math.pow(2, gen);
    for (let slot = 0; slot < slots; slot++) {
      const node = byKey.get(`${gen}:${slot}`);
      if (node) cells.push({ gen, slot, node });
    }
  }

  const headerLabels = [
    "Parents",
    "Grandparents",
    "Great-Grandparents",
    "Gen 4",
    "Gen 5",
  ];

  const gridTemplateColumns = COL_FR.map((n) => `${n}fr`).join(" ");

  return (
    <section>
      {/* Column headers — hidden in print to save vertical space */}
      <div
        className="mb-2 hidden gap-[5px] px-1 md:grid print:hidden"
        style={{ gridTemplateColumns }}
      >
        {headerLabels.map((label, i) => (
          <div
            key={label}
            className={`text-text-muted border-hairline border-b pb-1 text-[10px] font-semibold tracking-[0.15em] uppercase ${i === 0 ? "text-rhosyn-red/80" : ""}`}
          >
            {label}
          </div>
        ))}
      </div>

      <div className="overflow-x-auto print:overflow-visible">
        <div
          className="pedigree-grid grid min-w-[1100px] gap-[3px] print:min-w-0 print:gap-[2px]"
          style={{
            gridTemplateColumns,
            gridTemplateRows: "repeat(32, minmax(22px, 1fr))",
          }}
        >
          {cells.map(({ gen, slot, node }) => {
            const rowSpan = GEN_SPAN[gen]!;
            const rowStart = slot * rowSpan + 1;
            return (
              <div
                key={`${gen}:${slot}:${node.id}`}
                style={{
                  gridColumn: `${gen}`,
                  gridRow: `${rowStart} / span ${rowSpan}`,
                }}
              >
                <AncestorCell
                  node={node}
                  photo={photos.get(node.name)}
                  isCommon={commonAncestorNames.has(node.name)}
                  gen={gen}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
