"use client";

import { useMemo } from "react";
import { type PedigreeNode as PedigreeNodeType } from "@/lib/schemas/dog";
import { PedigreeNode } from "./PedigreeNode";

interface PedigreeChartProps {
  nodes: PedigreeNodeType[];
  commonAncestorNames: Set<string>;
  onNodeClick?: (node: PedigreeNodeType) => void;
  maxGenerations?: number;
}

/**
 * Canonical 5-generation pedigree layout.
 *
 * Each generation N has 2^N slots. A dog's slot in its generation is
 * encoded by its path: 'S' = 0 (top half), 'D' = 1 (bottom half), MSB
 * first. Example: path "SD" at gen 2 → slot 01 binary = slot 1.
 *
 * Each parent sits centred between the two children it feeds into, so
 * a dog at (gen, slot) has its two parents at (gen+1, slot*2) and
 * (gen+1, slot*2+1). Visually, the target is on the left and the tree
 * fans out to the right.
 */
export function PedigreeChart({
  nodes,
  commonAncestorNames,
  onNodeClick,
  maxGenerations = 5,
}: PedigreeChartProps) {
  const NODE_WIDTH = 170;
  const NODE_HEIGHT = 56;
  const GEN_GAP = 36; // horizontal gap between generations
  const SLOT_HEIGHT = NODE_HEIGHT + 8; // min height per leaf slot

  // Compute each node's (column, slot-index-at-deepest-generation)
  const { positions, chartWidth, chartHeight } = useMemo(() => {
    const leafCount = Math.pow(2, maxGenerations);
    const totalHeight = leafCount * SLOT_HEIGHT;
    const positions = new Map<string, { x: number; y: number }>();

    for (const node of nodes) {
      if (node.gen > maxGenerations) continue;

      // Derive slot index at deepest generation: walk the path where every
      // remaining generation is assumed to span its range evenly. For an
      // ancestor at gen G with path p, its slot at gen G is the integer
      // produced by interpreting p as binary (S=0, D=1). That ancestor
      // spans the vertical range of 2^(maxGen-G) leaves centred on its
      // slot at gen G.
      let slotAtGen = 0;
      for (const c of node.path) {
        slotAtGen = slotAtGen * 2 + (c === "D" ? 1 : 0);
      }
      // Vertical span this node occupies at leaf resolution
      const leafSpan = Math.pow(2, maxGenerations - node.gen);
      const leafStart = slotAtGen * leafSpan;
      const centerLeaf = leafStart + leafSpan / 2;
      const y = centerLeaf * SLOT_HEIGHT - NODE_HEIGHT / 2;
      const x = node.gen * (NODE_WIDTH + GEN_GAP);
      positions.set(node.path, { x, y });
    }

    const chartWidth = (maxGenerations + 1) * (NODE_WIDTH + GEN_GAP);
    return { positions, chartWidth, chartHeight: totalHeight };
  }, [nodes, maxGenerations, NODE_WIDTH, NODE_HEIGHT, GEN_GAP, SLOT_HEIGHT]);

  // Build connection lines: each child (gen N) connects back to its child's
  // position in gen N-1. The "child" in lineage terms is the dog whose parent
  // this node is — so a node at path "SD" connects to node at path "S".
  const lines = useMemo(() => {
    const out: Array<{
      d: string;
      key: string;
    }> = [];

    for (const node of nodes) {
      if (node.gen === 0 || node.gen > maxGenerations) continue;
      const childPath = node.path.slice(0, -1);
      const parentPos = positions.get(node.path);
      const childPos = positions.get(childPath);
      if (!parentPos || !childPos) continue;

      const x1 = childPos.x + NODE_WIDTH;
      const y1 = childPos.y + NODE_HEIGHT / 2;
      const x2 = parentPos.x;
      const y2 = parentPos.y + NODE_HEIGHT / 2;
      const midX = (x1 + x2) / 2;
      out.push({
        key: `${childPath}->${node.path}`,
        d: `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`,
      });
    }

    return out;
  }, [nodes, positions, maxGenerations, NODE_WIDTH, NODE_HEIGHT]);

  return (
    <div className="border-hairline bg-warm-white w-full overflow-x-auto rounded-md border p-md">
      <div
        className="relative"
        style={{
          width: `${chartWidth}px`,
          height: `${chartHeight}px`,
          minWidth: "100%",
        }}
      >
        {/* Generation labels */}
        {Array.from({ length: maxGenerations + 1 }).map((_, gen) => (
          <div
            key={`gen-${gen}`}
            className="text-text-muted absolute -top-5 text-[10px] font-semibold tracking-[0.15em] uppercase"
            style={{
              left: `${gen * (NODE_WIDTH + GEN_GAP)}px`,
              width: `${NODE_WIDTH}px`,
            }}
          >
            {gen === 0 ? "Target" : `Gen ${gen}`}
          </div>
        ))}

        {/* Connections */}
        <svg
          className="pointer-events-none absolute inset-0"
          width={chartWidth}
          height={chartHeight}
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

        {/* Nodes */}
        {nodes.map((node) => {
          const pos = positions.get(node.path);
          if (!pos) return null;
          const isCommon = commonAncestorNames.has(node.name);

          return (
            <div
              key={`${node.id}-${node.path}`}
              className="absolute"
              style={{
                left: `${pos.x}px`,
                top: `${pos.y}px`,
                width: `${NODE_WIDTH}px`,
                height: `${NODE_HEIGHT}px`,
              }}
            >
              <PedigreeNode
                node={node}
                isCommonAncestor={isCommon}
                onClick={onNodeClick}
                compact
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
