"use client";

import React, { useState } from "react";
import { useField, useDocumentInfo } from "@payloadcms/ui";
import type { TextareaFieldClientComponent, StaticLabel, StaticDescription } from "payload";

// Helper to extract string from i18n label/description
function getLabelText(label: StaticLabel | undefined, fallback: string): string {
  if (!label) return fallback;
  if (typeof label === "string") return label;
  return label.en || Object.values(label)[0] || fallback;
}

function getDescriptionText(desc: StaticDescription | undefined): string | null {
  if (!desc) return null;
  if (typeof desc === "string") return desc;
  return desc.en || Object.values(desc)[0] || null;
}

/**
 * LinebreedingField Component
 * Text area for linebreeding info with a button to calculate from pedigree
 */
export const LinebreedingField: TextareaFieldClientComponent = ({
  path,
  field,
}) => {
  const { value, setValue } = useField<string>({ path });
  const { id } = useDocumentInfo();
  const nameField = useField<string>({ path: "name" });
  const [isCalculating, setIsCalculating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCalculate = async () => {
    if (!nameField.value) {
      setError("Dog name is required to calculate linebreeding");
      return;
    }

    setIsCalculating(true);
    setError(null);

    try {
      const params = new URLSearchParams({ name: nameField.value });
      const res = await fetch(`/api/linebreeding?${params.toString()}`);

      if (!res.ok) {
        throw new Error("Failed to calculate linebreeding");
      }

      const data = await res.json();

      if (data.summary) {
        setValue(data.summary);
      } else {
        setValue("None detected");
      }
    } catch (err) {
      console.error("Linebreeding calculation error:", err);
      setError("Failed to calculate linebreeding. The dog may not have pedigree data.");
    } finally {
      setIsCalculating(false);
    }
  };

  const labelText = getLabelText(field.label, "Linebreeding");
  const descriptionText = getDescriptionText(field.admin?.description);

  return (
    <div className="field-type textarea">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
        <label className="field-label">
          {labelText}
        </label>
        <button
          type="button"
          onClick={handleCalculate}
          disabled={isCalculating || !id}
          style={{
            padding: "6px 12px",
            fontSize: "12px",
            backgroundColor: isCalculating ? "#9ca3af" : "#3b82f6",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: isCalculating || !id ? "not-allowed" : "pointer",
          }}
        >
          {isCalculating ? "Calculating..." : "Calculate from Pedigree"}
        </button>
      </div>

      {descriptionText && (
        <div className="field-description" style={{ marginBottom: "8px" }}>
          {descriptionText}
        </div>
      )}

      {error && (
        <div style={{ color: "#dc2626", fontSize: "12px", marginBottom: "8px" }}>
          {error}
        </div>
      )}

      {!id && (
        <div style={{ color: "#9ca3af", fontSize: "12px", marginBottom: "8px" }}>
          Save the record first to enable calculation
        </div>
      )}

      <textarea
        value={value || ""}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Enter linebreeding info or click Calculate..."
        rows={4}
        style={{
          width: "100%",
          padding: "10px",
          border: "1px solid var(--theme-elevation-150)",
          borderRadius: "4px",
          fontSize: "14px",
          backgroundColor: "var(--theme-elevation-0)",
          color: "var(--theme-elevation-1000)",
          resize: "vertical",
        }}
      />
    </div>
  );
};

export default LinebreedingField;
