/**
 * ShowResults Component
 * Display show results, titles, classifications, and achievements
 *
 * Features:
 * - Displays titles, grade, classification, obedience, certifications
 * - Free-form show results text
 * - Clean, organized layout
 * - Handles missing data gracefully
 */

import React from "react";

interface ShowResultsProps {
  titles?: string | null;
  grade?: string | null;
  classification?: string | null;
  obedience?: string | null;
  certifications?: string | null;
  showResults?: string | null;
  className?: string;
}

/**
 * Badge component for displaying individual achievements
 */
const AchievementBadge: React.FC<{ label: string; value: string }> = ({
  label,
  value,
}) => {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-text-muted text-xs font-semibold tracking-wide uppercase">
        {label}
      </span>
      <span className="text-text-primary text-base font-bold">{value}</span>
    </div>
  );
};

export const ShowResults: React.FC<ShowResultsProps> = ({
  titles,
  grade,
  classification,
  obedience,
  certifications,
  showResults,
  className = "",
}) => {
  const hasAchievements =
    titles || grade || classification || obedience || certifications;
  const hasShowResults = showResults && showResults.trim() !== "";

  if (!hasAchievements && !hasShowResults) {
    return null;
  }

  return (
    <div
      className={`bg-warm-white border-soft-gray rounded-lg border p-6 ${className}`}
    >
      <h2 className="font-display text-text-primary mb-4 text-2xl font-bold">
        Show Results & Achievements
      </h2>

      {/* Achievement Badges */}
      {hasAchievements && (
        <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-3">
          {titles && <AchievementBadge label="Titles" value={titles} />}
          {grade && <AchievementBadge label="Grade" value={grade} />}
          {classification && (
            <AchievementBadge label="Classification" value={classification} />
          )}
          {obedience && (
            <AchievementBadge label="Obedience" value={obedience} />
          )}
          {certifications && (
            <AchievementBadge label="Certifications" value={certifications} />
          )}
        </div>
      )}

      {/* Show Results Text */}
      {hasShowResults && (
        <div className="border-soft-gray mt-4 border-t pt-4">
          <h3 className="text-text-primary mb-2 font-semibold">Show History</h3>
          <div className="prose prose-sm text-text-secondary max-w-none whitespace-pre-line">
            {showResults}
          </div>
        </div>
      )}
    </div>
  );
};
