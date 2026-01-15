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
 * PedigreeChart - Horizontal tree layout with connecting lines
 *
 * Layout:
 * - Generation 0 (target) on the left
 * - Generations 1-5 flowing to the right
 * - Connecting lines between parents and children
 * - Responsive scaling based on screen size
 */
export function PedigreeChart({
  nodes,
  commonAncestorNames,
  onNodeClick,
  maxGenerations = 5,
}: PedigreeChartProps) {
  // Group nodes by generation
  const nodesByGeneration = useMemo(() => {
    const groups: Map<number, PedigreeNodeType[]> = new Map();

    for (let gen = 0; gen <= maxGenerations; gen++) {
      groups.set(gen, []);
    }

    nodes.forEach((node) => {
      if (node.gen <= maxGenerations) {
        const group = groups.get(node.gen);
        if (group) {
          group.push(node);
        }
      }
    });

    // Sort nodes within each generation by path for proper visual ordering
    groups.forEach((group) => {
      group.sort((a, b) => a.path.localeCompare(b.path));
    });

    return groups;
  }, [nodes, maxGenerations]);

  // Calculate node dimensions
  const nodeHeight = 120; // Height of each node block
  const nodeWidth = 200; // Width of each node
  const generationGap = 220; // Horizontal spacing between generations
  const verticalSpacing = 20; // Vertical spacing between nodes

  // Build node positions for absolute positioning
  const nodePositions = useMemo(() => {
    const positions = new Map<string, { x: number; y: number }>();

    nodesByGeneration.forEach((genNodes: PedigreeNodeType[], gen: number) => {
      const startY = 0;

      genNodes.forEach((node: PedigreeNodeType, index: number) => {
        const x = gen * generationGap;
        const y = startY + index * (nodeHeight + verticalSpacing);
        positions.set(node.path, { x, y });
      });
    });

    return positions;
  }, [nodesByGeneration, nodeHeight, verticalSpacing, generationGap]);

  // Build connecting lines between nodes
  const connectionLines = useMemo(() => {
    const lines: Array<{
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      parentPath: string;
      childPath: string;
    }> = [];

    nodes.forEach((node: PedigreeNodeType) => {
      if (node.gen === 0) return; // Skip target dog (no parent to connect to)

      // Find parent node (one generation back, path minus last character)
      const parentPath: string = node.path.slice(0, -1);
      const parentPos = nodePositions.get(parentPath);
      const childPos = nodePositions.get(node.path);

      if (parentPos && childPos) {
        // Line from right edge of parent to left edge of child
        const x1: number = parentPos.x + nodeWidth;
        const y1: number = parentPos.y + nodeHeight / 2;
        const x2: number = childPos.x;
        const y2: number = childPos.y + nodeHeight / 2;

        lines.push({
          x1,
          y1,
          x2,
          y2,
          parentPath,
          childPath: node.path,
        });
      }
    });

    return lines;
  }, [nodes, nodePositions, nodeHeight, nodeWidth]);

  // Calculate total chart dimensions
  const chartWidth = maxGenerations * generationGap + nodeWidth + 40;
  const maxNodesInGen = Math.max(
    ...Array.from(nodesByGeneration.values()).map((g) => g.length),
  );
  const chartHeight = maxNodesInGen * (nodeHeight + verticalSpacing) + 40;

  return (
    <div className="relative w-full overflow-auto rounded-lg border border-gray-200 bg-white p-4">
      <div
        className="relative"
        style={{
          width: `${chartWidth}px`,
          height: `${chartHeight}px`,
          minHeight: "400px",
        }}
      >
        {/* SVG for connecting lines */}
        <svg
          className="pointer-events-none absolute inset-0"
          width={chartWidth}
          height={chartHeight}
        >
          {connectionLines.map((line, index: number) => {
            // Calculate control points for smooth curved lines
            const midX: number = (line.x1 + line.x2) / 2;

            return (
              <path
                key={`line-${index}-${line.parentPath}-${line.childPath}`}
                d={`M ${line.x1} ${line.y1} C ${midX} ${line.y1}, ${midX} ${line.y2}, ${line.x2} ${line.y2}`}
                stroke="currentColor"
                strokeWidth="2"
                fill="none"
                className="text-gray-300"
                opacity="0.6"
              />
            );
          })}
        </svg>

        {/* Render nodes */}
        {nodes.map((node: PedigreeNodeType) => {
          const position = nodePositions.get(node.path);
          if (!position) return null;

          const isCommonAncestor: boolean = commonAncestorNames.has(node.name);

          return (
            <div
              key={`node-${node.id}-${node.path}`}
              className="absolute transition-all"
              style={{
                left: `${position.x}px`,
                top: `${position.y}px`,
                width: `${nodeWidth}px`,
                height: `${nodeHeight}px`,
              }}
            >
              <PedigreeNode
                node={node}
                isCommonAncestor={isCommonAncestor}
                onClick={onNodeClick}
              />
            </div>
          );
        })}

        {/* Generation labels */}
        {Array.from(nodesByGeneration.keys()).map((gen) => (
          <div
            key={`gen-label-${gen}`}
            className="absolute text-xs font-semibold tracking-wider text-gray-400 uppercase"
            style={{
              left: `${gen * generationGap + nodeWidth / 2 - 40}px`,
              top: "-24px",
            }}
          >
            {gen === 0 ? "Target" : `Gen ${gen}`}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-4 border-t border-gray-200 pt-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded-full bg-blue-600"></div>
          <span className="text-gray-600">Male</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded-full bg-pink-600"></div>
          <span className="text-gray-600">Female</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-gold text-gsd-black flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold">
            LB
          </div>
          <span className="text-gray-600">Common Ancestor (Linebreeding)</span>
        </div>
      </div>
    </div>
  );
}
