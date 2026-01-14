"use client";

import { type PedigreeNode as PedigreeNodeType } from "@/lib/schemas/dog";
import { useMemo } from "react";

interface PedigreeNodeProps {
  node: PedigreeNodeType;
  isCommonAncestor?: boolean;
  onClick?: (node: PedigreeNodeType) => void;
  compact?: boolean;
}

/**
 * PedigreeNode - Individual dog node in pedigree tree
 *
 * Features:
 * - Name display with truncation
 * - Sex indicator (M/F with color coding)
 * - Generation indicator
 * - Common ancestor badge if appears multiple times
 * - Click handler for viewing dog details
 */
export function PedigreeNode({
  node,
  isCommonAncestor = false,
  onClick,
  compact = false,
}: PedigreeNodeProps) {
  // Format date of birth
  const formattedDOB = useMemo(() => {
    if (!node.date_of_birth) return null;
    const date = new Date(node.date_of_birth);
    return date.toLocaleDateString("en-GB", {
      year: "numeric",
      month: "short",
    });
  }, [node.date_of_birth]);

  // Sex color coding
  const sexColor = useMemo(() => {
    if (node.sex === "M") {
      return "bg-blue-50 text-blue-700 border-blue-200";
    } else if (node.sex === "F") {
      return "bg-pink-50 text-pink-700 border-pink-200";
    }
    return "bg-gray-50 text-gray-700 border-gray-200";
  }, [node.sex]);

  const handleClick = () => {
    if (onClick) {
      onClick(node);
    }
  };

  return (
    <div
      className={`
        relative rounded border transition-all
        ${sexColor}
        ${onClick ? "cursor-pointer hover:shadow-md hover:scale-105" : ""}
        ${isCommonAncestor ? "ring-2 ring-gold ring-offset-2" : ""}
        ${compact ? "px-2 py-1.5 text-xs" : "px-3 py-2 text-sm"}
      `}
      onClick={handleClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          handleClick();
        }
      }}
    >
      {/* Common ancestor badge */}
      {isCommonAncestor && (
        <div className="absolute -top-2 -right-2 z-10">
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-gold text-[10px] font-bold text-gsd-black shadow-md">
            LB
          </div>
        </div>
      )}

      {/* Node content */}
      <div className="space-y-0.5">
        {/* Name */}
        <div
          className={`font-semibold leading-tight ${
            compact ? "max-w-[120px]" : "max-w-[180px]"
          }`}
          title={node.name}
        >
          <div className="truncate">{node.name}</div>
        </div>

        {/* Additional info (non-compact mode) */}
        {!compact && (
          <>
            {/* DOB */}
            {formattedDOB && (
              <div className="text-[10px] opacity-75">{formattedDOB}</div>
            )}

            {/* Registration number */}
            {node.registration_number && (
              <div className="text-[10px] font-mono opacity-60">
                {node.registration_number}
              </div>
            )}

            {/* Titles (if any) */}
            {node.titles && (
              <div className="text-[10px] font-semibold opacity-75">
                {node.titles}
              </div>
            )}

            {/* Health scores */}
            {(node.hip_score || node.elbow_score) && (
              <div className="flex gap-1.5 text-[9px] font-mono opacity-60">
                {node.hip_score && (
                  <span title="Hip Score">HD: {node.hip_score}</span>
                )}
                {node.elbow_score && (
                  <span title="Elbow Score">ED: {node.elbow_score}</span>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Sex indicator badge */}
      <div
        className={`
        absolute bottom-1 right-1 flex h-4 w-4 items-center justify-center
        rounded-full text-[9px] font-bold
        ${node.sex === "M" ? "bg-blue-600 text-white" : ""}
        ${node.sex === "F" ? "bg-pink-600 text-white" : ""}
        ${!node.sex ? "bg-gray-400 text-white" : ""}
      `}
        title={node.sex === "M" ? "Male" : node.sex === "F" ? "Female" : "Unknown"}
      >
        {node.sex || "?"}
      </div>

      {/* Generation indicator (subtle) */}
      <div
        className="absolute top-0.5 left-0.5 text-[8px] opacity-30 font-mono"
        title={`Generation ${node.gen}`}
      >
        G{node.gen}
      </div>
    </div>
  );
}
