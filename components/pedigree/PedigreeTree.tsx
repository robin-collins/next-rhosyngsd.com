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

/** Whether the generation shows an image. */
const GEN_HAS_IMAGE: Record<number, boolean> = {
  1: true,
  2: true,
  3: true,
  4: false,
  5: false,
};

/** Slot index (0-based) at its own generation, derived from path S=0/D=1 MSB-first. */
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
      className={`border-hairline bg-warm-white flex h-full min-h-0 overflow-hidden rounded-sm border ${isCommon ? "ring-gold ring-1" : ""}`}
    >
      {hasImage && (
        <Link
          href={`/dogs/${slug}`}
          className={`bg-soft-gray relative flex-none overflow-hidden ${gen === 1 ? "w-[45%]" : gen === 2 ? "w-[42%]" : "w-[40%]"}`}
        >
          {photoSrc ? (
            <Image
              src={photoSrc}
              alt={node.name}
              fill
              sizes="200px"
              className="object-cover"
            />
          ) : (
            <div className="text-text-muted flex h-full w-full items-center justify-center text-[9px] tracking-wider uppercase">
              No photo
            </div>
          )}
        </Link>
      )}
      <div
        className={`flex min-w-0 flex-1 flex-col justify-center overflow-hidden leading-tight ${gen <= 2 ? "px-2 py-1.5" : gen === 3 ? "px-2 py-1" : "px-1.5 py-0.5"}`}
      >
        <Link
          href={`/dogs/${slug}`}
          className={`font-display text-rhosyn-red hover:text-rhosyn-crimson truncate font-semibold ${gen === 1 ? "text-[13px]" : gen === 2 ? "text-[11.5px]" : gen === 3 ? "text-[10.5px]" : gen === 4 ? "text-[9.5px]" : "text-[9px]"}`}
          title={node.name}
        >
          {node.name}
        </Link>
        {gen <= 3 && node.titles && (
          <div
            className={`text-text-muted truncate ${gen === 1 ? "text-[10px]" : "text-[9px]"}`}
          >
            {node.titles}
          </div>
        )}
        {gen <= 3 && node.registration_number && (
          <div
            className={`text-text-muted truncate font-mono ${gen === 1 ? "text-[9.5px]" : "text-[8.5px]"}`}
          >
            REG #{node.registration_number}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * 5-generation pedigree in a rigid grid.
 *
 * Column = generation (1..5), row-span per gen = 2^(5-gen). Each cell stacks
 * vertically with no connecting lines — matches the legacy layout.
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

  // Emit cells in DOM order sorted by (gen asc, slot asc) — browsers respect
  // CSS grid placement regardless of DOM order, but keeping it deterministic.
  const cells: Array<{ gen: number; slot: number; node: PedigreeNode }> = [];
  for (let gen = 1; gen <= 5; gen++) {
    const slots = Math.pow(2, gen);
    for (let slot = 0; slot < slots; slot++) {
      const node = byKey.get(`${gen}:${slot}`);
      if (node) cells.push({ gen, slot, node });
    }
  }

  return (
    <div className="border-hairline bg-warm-white print:bg-white print:border-0 rounded-md border overflow-x-auto">
      <div
        className="pedigree-grid grid min-w-[1100px] gap-[3px] p-2 print:min-w-0 print:gap-[2px] print:p-0"
        style={{
          gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)",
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
  );
}
