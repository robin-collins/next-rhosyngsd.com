/**
 * HealthScores Component
 * Display hip and elbow health scores in a clean, readable format
 *
 * Features:
 * - Displays hip and elbow scores
 * - Handles various score formats (numeric, letter grades)
 * - Empty state for missing scores
 * - Accessible design
 */

import React from "react";

interface HealthScoresProps {
  hipScore?: string | null;
  elbowScore?: string | null;
  hneg?: string | null;
  className?: string;
}

/**
 * Format health score for display
 * Handles various formats: "5:5", "A1", "Normal", etc.
 */
function formatScore(score: string | null | undefined): string {
  if (!score || score.trim() === "") {
    return "Not recorded";
  }
  return score.trim();
}

/**
 * Determine if score is "good" based on common values
 */
function isGoodScore(score: string | null | undefined): boolean {
  if (!score) return false;
  const lower = score.toLowerCase();

  // Good values
  if (lower.includes("normal")) return true;
  if (lower.includes("clear")) return true;
  if (lower === "0:0" || lower === "0") return true;
  if (lower.startsWith("a")) return true; // A1, A2, etc.

  // Check numeric values (lower is better)
  const match = score.match(/^(\d+)/);
  if (match) {
    const value = parseInt(match[1], 10);
    return value <= 5; // Scores 0-5 are generally good
  }

  return false;
}

export const HealthScores: React.FC<HealthScoresProps> = ({
  hipScore,
  elbowScore,
  hneg,
  className = "",
}) => {
  const formattedHip = formatScore(hipScore);
  const formattedElbow = formatScore(elbowScore);
  const formattedHneg = formatScore(hneg);

  const hasAnyScore = hipScore || elbowScore || hneg;

  if (!hasAnyScore) {
    return null;
  }

  return (
    <div className={`bg-warm-white border border-soft-gray rounded-lg p-6 ${className}`}>
      <h2 className="font-display text-2xl font-bold text-text-primary mb-4">
        Health Scores
      </h2>

      <div className="space-y-3">
        {/* Hip Score */}
        {hipScore && (
          <div className="flex items-center justify-between py-2 border-b border-soft-gray last:border-b-0">
            <span className="font-semibold text-text-secondary">Hip Score:</span>
            <span
              className={`
                font-bold text-lg
                ${isGoodScore(hipScore) ? "text-green-700" : "text-text-primary"}
              `}
            >
              {formattedHip}
            </span>
          </div>
        )}

        {/* Elbow Score */}
        {elbowScore && (
          <div className="flex items-center justify-between py-2 border-b border-soft-gray last:border-b-0">
            <span className="font-semibold text-text-secondary">Elbow Score:</span>
            <span
              className={`
                font-bold text-lg
                ${isGoodScore(elbowScore) ? "text-green-700" : "text-text-primary"}
              `}
            >
              {formattedElbow}
            </span>
          </div>
        )}

        {/* Haemophilia Status */}
        {hneg && (
          <div className="flex items-center justify-between py-2 border-b border-soft-gray last:border-b-0">
            <span className="font-semibold text-text-secondary">Haemophilia:</span>
            <span
              className={`
                font-bold text-lg
                ${formattedHneg.toLowerCase().includes("neg") || formattedHneg.toLowerCase().includes("clear")
                  ? "text-green-700"
                  : "text-text-primary"}
              `}
            >
              {formattedHneg}
            </span>
          </div>
        )}
      </div>

      {/* Info note */}
      <div className="mt-4 pt-4 border-t border-soft-gray">
        <p className="text-xs text-text-muted">
          Health scores are based on official veterinary assessments and breed-specific evaluations.
        </p>
      </div>
    </div>
  );
};
