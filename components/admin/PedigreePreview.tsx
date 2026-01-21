"use client";

import React, { useState, useEffect } from "react";
import { useField, useDocumentInfo } from "@payloadcms/ui";
import type { UIFieldClientComponent } from "payload";

interface Ancestor {
  name: string;
  sex: string | null;
  gen: number;
  path: string;
}

interface PedigreeData {
  target: { name: string };
  ancestors: Ancestor[];
  linebreeding_summary: string;
}

/**
 * PedigreePreview Component
 * Shows a 3-generation pedigree tree in the admin edit view
 */
export const PedigreePreview: UIFieldClientComponent = () => {
  const { id } = useDocumentInfo();
  const { value: dogName } = useField<string>({ path: "name" });
  const [pedigree, setPedigree] = useState<PedigreeData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPedigree = async () => {
      if (!dogName) return;

      setIsLoading(true);
      setError(null);

      try {
        const slug = dogName.toLowerCase().replace(/\s+/g, "-");
        const res = await fetch(`/api/pedigree/${encodeURIComponent(slug)}`);

        if (res.ok) {
          const data = await res.json();
          setPedigree(data);
        } else if (res.status === 404) {
          setError("No pedigree data found");
        } else {
          setError("Failed to load pedigree");
        }
      } catch (err) {
        setError("Failed to load pedigree");
        console.error("Pedigree fetch error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    // Debounce the fetch
    const timeout = setTimeout(fetchPedigree, 500);
    return () => clearTimeout(timeout);
  }, [dogName]);

  // Get ancestor by path
  const getAncestor = (path: string): Ancestor | undefined => {
    return pedigree?.ancestors.find((a) => a.path === path);
  };

  // Render an ancestor cell
  const renderAncestor = (path: string, label: string) => {
    const ancestor = getAncestor(path);
    return (
      <div style={{ padding: "4px 8px", backgroundColor: ancestor?.sex === "M" ? "#dbeafe" : ancestor?.sex === "F" ? "#fce7f3" : "#f3f4f6", borderRadius: "4px", fontSize: "12px", minHeight: "24px" }}>
        {ancestor?.name || <span style={{ color: "#9ca3af", fontStyle: "italic" }}>{label}</span>}
      </div>
    );
  };

  if (!id) {
    return (
      <div style={{ padding: "16px", backgroundColor: "#f9fafb", borderRadius: "8px", marginBottom: "16px" }}>
        <p style={{ color: "#6b7280", fontSize: "14px" }}>Save the dog record to see pedigree preview</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div style={{ padding: "16px", backgroundColor: "#f9fafb", borderRadius: "8px", marginBottom: "16px" }}>
        <p style={{ color: "#6b7280", fontSize: "14px" }}>Loading pedigree...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: "16px", backgroundColor: "#fef2f2", borderRadius: "8px", marginBottom: "16px" }}>
        <p style={{ color: "#991b1b", fontSize: "14px" }}>{error}</p>
      </div>
    );
  }

  if (!pedigree) {
    return null;
  }

  return (
    <div style={{ padding: "16px", backgroundColor: "#f9fafb", borderRadius: "8px", marginBottom: "16px" }}>
      <h3 style={{ fontSize: "14px", fontWeight: "600", marginBottom: "12px", color: "#374151" }}>
        3-Generation Pedigree Preview
      </h3>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px", fontSize: "12px" }}>
        {/* Generation 3 (Great-grandparents) */}
        <div style={{ gridColumn: "3", display: "flex", flexDirection: "column", gap: "4px" }}>
          {renderAncestor("SSS", "GGS (Paternal)")}
          {renderAncestor("SSD", "GGD (Paternal)")}
          {renderAncestor("SDS", "GGS (Paternal)")}
          {renderAncestor("SDD", "GGD (Paternal)")}
          {renderAncestor("DSS", "GGS (Maternal)")}
          {renderAncestor("DSD", "GGD (Maternal)")}
          {renderAncestor("DDS", "GGS (Maternal)")}
          {renderAncestor("DDD", "GGD (Maternal)")}
        </div>

        {/* Generation 2 (Grandparents) */}
        <div style={{ gridColumn: "2", gridRow: "1", display: "flex", flexDirection: "column", gap: "4px", justifyContent: "space-around" }}>
          {renderAncestor("SS", "Paternal GS")}
          {renderAncestor("SD", "Paternal GD")}
          {renderAncestor("DS", "Maternal GS")}
          {renderAncestor("DD", "Maternal GD")}
        </div>

        {/* Generation 1 (Parents) */}
        <div style={{ gridColumn: "1", gridRow: "1", display: "flex", flexDirection: "column", gap: "4px", justifyContent: "space-around" }}>
          {renderAncestor("S", "Sire")}
          {renderAncestor("D", "Dam")}
        </div>
      </div>

      {pedigree.linebreeding_summary && pedigree.linebreeding_summary !== "None detected" && (
        <div style={{ marginTop: "12px", padding: "8px", backgroundColor: "#fef3c7", borderRadius: "4px" }}>
          <p style={{ fontSize: "12px", color: "#92400e" }}>
            <strong>Linebreeding:</strong> {pedigree.linebreeding_summary}
          </p>
        </div>
      )}
    </div>
  );
}

export default PedigreePreview;
