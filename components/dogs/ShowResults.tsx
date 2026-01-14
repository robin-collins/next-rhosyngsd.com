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
      <span className="text-xs font-semibold text-text-muted uppercase tracking-wide">
        {label}
      </span>
      <span className="text-base font-bold text-text-primary">{value}</span>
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
  const hasAchievements = titles || grade || classification || obedience || certifications;
  const hasShowResults = showResults && showResults.trim() !== "";

  if (!hasAchievements && !hasShowResults) {
    return null;
  }

  return (
    <div className={`bg-warm-white border border-soft-gray rounded-lg p-6 ${className}`}>
      <h2 className="font-display text-2xl font-bold text-text-primary mb-4">
        Show Results & Achievements
      </h2>

      {/* Achievement Badges */}
      {hasAchievements && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          {titles && <AchievementBadge label="Titles" value={titles} />}
          {grade && <AchievementBadge label="Grade" value={grade} />}
          {classification && (
            <AchievementBadge label="Classification" value={classification} />
          )}
          {obedience && <AchievementBadge label="Obedience" value={obedience} />}
          {certifications && (
            <AchievementBadge label="Certifications" value={certifications} />
          )}
        </div>
      )}

      {/* Show Results Text */}
      {hasShowResults && (
        <div className="mt-4 pt-4 border-t border-soft-gray">
          <h3 className="font-semibold text-text-primary mb-2">Show History</h3>
          <div className="prose prose-sm max-w-none text-text-secondary whitespace-pre-line">
            {showResults}
          </div>
        </div>
      )}
    </div>
  );
};
