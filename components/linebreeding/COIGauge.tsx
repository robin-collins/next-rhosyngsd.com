"use client";

/**
 * COI Gauge Component
 *
 * Visual gauge showing the Coefficient of Inbreeding (COI) percentage
 * with color-coded risk levels:
 * - Green (<6.25%): Low inbreeding
 * - Gold (6.25-12.5%): Moderate inbreeding
 * - Orange (12.5-25%): High inbreeding
 * - Red (>25%): Very high inbreeding
 */

import React from "react";
import {
  getCOIRiskLevel,
  getCOIColor,
  COI_THRESHOLDS,
} from "@/lib/linebreeding";

interface COIGaugeProps {
  coiPercentage: number;
  classification: string;
  size?: "small" | "medium" | "large";
}

export default function COIGauge({
  coiPercentage,
  classification,
  size = "medium",
}: COIGaugeProps) {
  const riskLevel = getCOIRiskLevel(coiPercentage);
  const colors = getCOIColor(coiPercentage);

  // Size configurations
  const sizeConfig = {
    small: {
      container: "w-24 h-24",
      strokeWidth: 6,
      textSize: "text-lg",
      labelSize: "text-xs",
    },
    medium: {
      container: "w-36 h-36",
      strokeWidth: 8,
      textSize: "text-3xl",
      labelSize: "text-sm",
    },
    large: {
      container: "w-48 h-48",
      strokeWidth: 10,
      textSize: "text-4xl",
      labelSize: "text-base",
    },
  };

  const config = sizeConfig[size];

  // SVG circle calculations
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (coiPercentage / 100) * circumference;

  // Risk level descriptions
  const riskLabels = {
    low: "Low Risk",
    moderate: "Moderate",
    high: "High Risk",
    "very-high": "Very High",
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Circular Gauge */}
      <div className={`relative ${config.container}`}>
        <svg
          className="-rotate-90 transform"
          width="100%"
          height="100%"
          viewBox="0 0 120 120"
        >
          {/* Background circle */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            stroke="var(--soft-gray)"
            strokeWidth={config.strokeWidth}
            fill="none"
          />

          {/* Progress circle */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            stroke={colors.bg}
            strokeWidth={config.strokeWidth}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{
              transition: "stroke-dashoffset 1s ease-in-out, stroke 0.3s ease",
            }}
          />
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div
            className={`${config.textSize} font-bold`}
            style={{ color: colors.bg }}
          >
            {coiPercentage.toFixed(1)}%
          </div>
          <div
            className={`${config.labelSize} text-muted tracking-wider uppercase`}
          >
            COI
          </div>
        </div>
      </div>

      {/* Risk Level Badge */}
      <div
        className="rounded-full px-4 py-2 text-sm font-semibold tracking-wider uppercase"
        style={{
          backgroundColor: colors.bg,
          color: colors.text,
        }}
      >
        {riskLabels[riskLevel]}
      </div>

      {/* Classification Text */}
      <div className="text-secondary max-w-xs text-center text-sm">
        {classification}
      </div>

      {/* Reference Scale */}
      <div className="mt-2 w-full max-w-xs">
        <div className="text-muted mb-2 text-center text-xs">
          Reference Scale
        </div>
        <div className="flex items-center gap-2 text-xs">
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <div
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: "var(--green-health)" }}
              />
              <span className="text-muted">&lt; {COI_THRESHOLDS.LOW}%</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: "var(--gold)" }}
              />
              <span className="text-muted">
                {COI_THRESHOLDS.LOW}-{COI_THRESHOLDS.MODERATE}%
              </span>
            </div>
          </div>
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-[#FF8C00]" />
              <span className="text-muted">
                {COI_THRESHOLDS.MODERATE}-{COI_THRESHOLDS.HIGH}%
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: "var(--rhosyn-red)" }}
              />
              <span className="text-muted">&gt; {COI_THRESHOLDS.HIGH}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
