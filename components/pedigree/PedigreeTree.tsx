import Link from "next/link";
import Image from "next/image";
import type { PedigreeNode } from "@/lib/schemas/dog";
import type { DogPhotoData } from "@/lib/dog-photos";

interface PedigreeTreeProps {
  target: PedigreeNode;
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

// Visual size per generation (height in px of the photo + the card itself)
const GEN_SIZES: Record<number, { cardH: number; photoH: number }> = {
  1: { cardH: 128, photoH: 96 }, // sire / dam
  2: { cardH: 96, photoH: 64 }, // grandparents
  3: { cardH: 72, photoH: 44 }, // great-grandparents
  4: { cardH: 52, photoH: 0 }, // no image
  5: { cardH: 40, photoH: 0 }, // no image, just name
};

// Horizontal spacing per generation column
const GEN_COL_WIDTH = 220;
const TARGET_COL_WIDTH = 0; // Target dog is shown above the tree, not in the grid

/**
 * 5-generation pedigree tree with slot-based canonical layout.
 * Gen 1..5 are shown in columns with decreasing size; generation 4-5 are
 * name-only cards. Each cell is a link to /dogs/{slug}.
 */
export function PedigreeTree({
  ancestors,
  photos,
  commonAncestorNames,
}: PedigreeTreeProps) {
  const MAX_GEN = 5;
  const leafCount = Math.pow(2, MAX_GEN); // 32 leaf slots at gen 5
  const LEAF_HEIGHT = GEN_SIZES[5]!.cardH + 6; // tight vertical pitch
  const totalHeight = leafCount * LEAF_HEIGHT;

  // Build {gen} => slot => node map from paths (S=0, D=1 MSB first)
  const nodesBySlot = new Map<string, PedigreeNode>(); // key: `${gen}:${slot}`
  for (const node of ancestors) {
    if (node.gen < 1 || node.gen > MAX_GEN) continue;
    let slot = 0;
    for (const c of node.path) slot = slot * 2 + (c === "D" ? 1 : 0);
    nodesBySlot.set(`${node.gen}:${slot}`, node);
  }

  // Compute position for a given (gen, slot)
  const posFor = (gen: number, slot: number) => {
    const leafSpan = Math.pow(2, MAX_GEN - gen);
    const leafStart = slot * leafSpan;
    const centerLeaf = leafStart + leafSpan / 2;
    const y = centerLeaf * LEAF_HEIGHT;
    const x = (gen - 1) * GEN_COL_WIDTH + TARGET_COL_WIDTH;
    return { x, y };
  };

  const chartWidth = MAX_GEN * GEN_COL_WIDTH + 16;

  // Build lines — each child at gen N connects back to its parent-of-this-branch
  // at gen N-1 (which is the dog further up the tree we're describing). The
  // gen 1 nodes connect back to the target rendered separately.
  const lines: Array<{ d: string; key: string }> = [];
  for (const node of ancestors) {
    if (node.gen < 1 || node.gen > MAX_GEN) continue;
    let slot = 0;
    for (const c of node.path) slot = slot * 2 + (c === "D" ? 1 : 0);
    const myPos = posFor(node.gen, slot);

    if (node.gen === 1) {
      // Connect to (implicit) target at x = -GEN_COL_WIDTH/2, centred vertically
      const x1 = -20;
      const y1 = totalHeight / 2;
      const x2 = myPos.x;
      const y2 = myPos.y;
      const midX = (x1 + x2) / 2;
      lines.push({
        key: `t->${node.path}`,
        d: `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`,
      });
    } else {
      // Connect to parent one gen up; parent's slot is Math.floor(slot/2)
      const parentSlot = Math.floor(slot / 2);
      const parentPos = posFor(node.gen - 1, parentSlot);
      const parentCardW = 200;
      const x1 = parentPos.x + parentCardW;
      const y1 = parentPos.y;
      const x2 = myPos.x;
      const y2 = myPos.y;
      const midX = (x1 + x2) / 2;
      lines.push({
        key: `${node.gen - 1}:${parentSlot}->${node.path}`,
        d: `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`,
      });
    }
  }

  return (
    <div className="border-hairline bg-warm-white overflow-x-auto rounded-md border p-md print:overflow-visible print:border-0">
      {/* Generation header strip */}
      <div
        className="text-text-muted relative mb-sm"
        style={{ width: `${chartWidth}px`, minWidth: "100%" }}
      >
        {[1, 2, 3, 4, 5].map((gen) => (
          <div
            key={`h-${gen}`}
            className="absolute text-[10px] font-semibold tracking-[0.15em] uppercase"
            style={{
              left: `${(gen - 1) * GEN_COL_WIDTH}px`,
              width: `${GEN_COL_WIDTH - 12}px`,
            }}
          >
            {gen === 1
              ? "Sire / Dam"
              : gen === 2
                ? "Grandparents"
                : gen === 3
                  ? "Great-grandparents"
                  : gen === 4
                    ? "Gen 4"
                    : "Gen 5"}
          </div>
        ))}
      </div>

      <div
        className="relative"
        style={{ width: `${chartWidth}px`, height: `${totalHeight}px`, minWidth: "100%" }}
      >
        {/* Connection lines */}
        <svg
          className="pointer-events-none absolute inset-0"
          width={chartWidth}
          height={totalHeight}
        >
          {lines.map((line) => (
            <path
              key={line.key}
              d={line.d}
              stroke="var(--hairline)"
              strokeWidth="1.5"
              fill="none"
            />
          ))}
        </svg>

        {/* Cells */}
        {Array.from(nodesBySlot.entries()).map(([key, node]) => {
          const [genStr, slotStr] = key.split(":");
          const gen = parseInt(genStr!, 10);
          const slot = parseInt(slotStr!, 10);
          const { x, y } = posFor(gen, slot);
          const sizes = GEN_SIZES[gen]!;
          const photo = photos.get(node.name);
          const isCommon = commonAncestorNames.has(node.name);
          const slug = slugify(node.name);
          const sexDotClass =
            node.sex === "M"
              ? "bg-blue-600"
              : node.sex === "F"
                ? "bg-pink-600"
                : "bg-gray-400";

          return (
            <Link
              key={`node-${key}`}
              href={`/dogs/${slug}`}
              className={`border-hairline hover:border-rhosyn-red/40 bg-warm-white absolute block overflow-hidden rounded-sm border shadow-sm transition-colors ${isCommon ? "ring-gold ring-1" : ""}`}
              style={{
                left: `${x}px`,
                top: `${y - sizes.cardH / 2}px`,
                width: `${GEN_COL_WIDTH - 16}px`,
                height: `${sizes.cardH}px`,
              }}
              title={node.name}
            >
              {sizes.photoH > 0 && (
                <div
                  className="bg-soft-gray relative w-full overflow-hidden"
                  style={{ height: `${sizes.photoH}px` }}
                >
                  {photo?.thumbnailUrl || photo?.url ? (
                    <Image
                      src={photo.thumbnailUrl || photo.url}
                      alt={node.name}
                      fill
                      sizes="220px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="text-text-muted flex h-full w-full items-center justify-center text-[10px] tracking-wider uppercase">
                      No photo
                    </div>
                  )}
                </div>
              )}
              <div className="flex items-center justify-between gap-1 px-2 py-1">
                <div className="min-w-0">
                  <div className="font-display text-text-primary truncate text-xs font-semibold leading-tight">
                    {node.name}
                  </div>
                  {gen <= 3 && node.titles && (
                    <div className="text-text-muted truncate text-[9px] leading-tight">
                      {node.titles}
                    </div>
                  )}
                </div>
                <span
                  className={`flex h-2 w-2 flex-none rounded-full ${sexDotClass}`}
                  aria-label={
                    node.sex === "M" ? "Male" : node.sex === "F" ? "Female" : "Unknown"
                  }
                />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
