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
  if (match && match[1]) {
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
    <div
      className={`bg-warm-white border-soft-gray rounded-lg border p-6 ${className}`}
    >
      <h2 className="font-display text-text-primary mb-4 text-2xl font-bold">
        Health Scores
      </h2>

      <div className="space-y-3">
        {/* Hip Score */}
        {hipScore && (
          <div className="border-soft-gray flex items-center justify-between border-b py-2 last:border-b-0">
            <span className="text-text-secondary font-semibold">
              Hip Score:
            </span>
            <span
              className={`text-lg font-bold ${isGoodScore(hipScore) ? "text-green-700" : "text-text-primary"} `}
            >
              {formattedHip}
            </span>
          </div>
        )}

        {/* Elbow Score */}
        {elbowScore && (
          <div className="border-soft-gray flex items-center justify-between border-b py-2 last:border-b-0">
            <span className="text-text-secondary font-semibold">
              Elbow Score:
            </span>
            <span
              className={`text-lg font-bold ${isGoodScore(elbowScore) ? "text-green-700" : "text-text-primary"} `}
            >
              {formattedElbow}
            </span>
          </div>
        )}

        {/* Haemophilia Status */}
        {hneg && (
          <div className="border-soft-gray flex items-center justify-between border-b py-2 last:border-b-0">
            <span className="text-text-secondary font-semibold">
              Haemophilia:
            </span>
            <span
              className={`text-lg font-bold ${
                formattedHneg.toLowerCase().includes("neg") ||
                formattedHneg.toLowerCase().includes("clear")
                  ? "text-green-700"
                  : "text-text-primary"
              } `}
            >
              {formattedHneg}
            </span>
          </div>
        )}
      </div>

      {/* Info note */}
      <div className="border-soft-gray mt-4 border-t pt-4">
        <p className="text-text-muted text-xs">
          Health scores are based on official veterinary assessments and
          breed-specific evaluations.
        </p>
      </div>
    </div>
  );
};
