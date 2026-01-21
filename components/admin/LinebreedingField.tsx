"use client";

import React, { useState } from "react";
import { useField, useDocumentInfo } from "@payloadcms/ui";

interface FieldConfig {
  label?: string;
  admin?: {
    description?: string;
  };
}

interface LinebreedingFieldProps {
  path: string;
  field: FieldConfig;
}

/**
 * LinebreedingField Component
 * Text area for linebreeding info with a button to calculate from pedigree
 */
export const LinebreedingField: React.FC<LinebreedingFieldProps> = ({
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

  return (
    <div className="field-type textarea">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
        <label className="field-label">
          {field.label || "Linebreeding"}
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

      {field.admin?.description && (
        <div className="field-description" style={{ marginBottom: "8px" }}>
          {field.admin.description}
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
