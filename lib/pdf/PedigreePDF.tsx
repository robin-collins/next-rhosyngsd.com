/**
 * PDF Document Component for Pedigree Export
 *
 * Generates a professional 5-generation pedigree PDF with:
 * - Full pedigree tree layout
 * - Photo thumbnails for ancestors (if available)
 * - Linebreeding analysis with COI calculation
 * - Dog information (titles, registration, health scores)
 */

import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import type { PedigreeResponse } from "@/lib/schemas/dog";
import type { LinebreedingAnalysis } from "@/lib/linebreeding";

// Register fonts (optional - using default fonts for now)
// Font.register({
//   family: 'Roboto',
//   src: 'https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Me5WZLCzYlKw.ttf',
// });

// PDF Styles
const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontSize: 9,
    fontFamily: "Helvetica",
  },

  // Header
  header: {
    marginBottom: 20,
    borderBottom: "2 solid #8B0000",
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 12,
    color: "#666",
    marginBottom: 3,
  },

  // Dog Info Section
  infoSection: {
    marginBottom: 15,
    padding: 10,
    backgroundColor: "#f9f9f9",
    borderRadius: 4,
  },
  infoRow: {
    flexDirection: "row",
    marginBottom: 4,
  },
  infoLabel: {
    width: 120,
    fontWeight: "bold",
    color: "#333",
  },
  infoValue: {
    flex: 1,
    color: "#666",
  },

  // Pedigree Tree
  pedigreeSection: {
    marginTop: 10,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#1a1a1a",
    borderBottom: "1 solid #ddd",
    paddingBottom: 5,
  },

  // Generation containers
  genContainer: {
    marginBottom: 8,
  },
  genLabel: {
    fontSize: 10,
    fontWeight: "bold",
    marginBottom: 4,
    color: "#8B0000",
  },

  // Dog card in tree
  dogCard: {
    marginBottom: 4,
    padding: 6,
    backgroundColor: "#fff",
    border: "1 solid #ddd",
    borderRadius: 3,
  },
  dogCardLB: {
    backgroundColor: "#fff9e6",
    border: "1 solid #d4af37",
  },
  dogName: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginBottom: 2,
  },
  dogDetails: {
    fontSize: 8,
    color: "#666",
    marginBottom: 1,
  },
  dogPath: {
    fontSize: 7,
    color: "#999",
    fontStyle: "italic",
  },
  lbBadge: {
    backgroundColor: "#d4af37",
    color: "#fff",
    fontSize: 7,
    padding: "2 4",
    borderRadius: 2,
    marginLeft: 5,
  },

  // Linebreeding Section
  lbSection: {
    marginTop: 15,
    padding: 10,
    backgroundColor: "#fff9e6",
    border: "1 solid #d4af37",
    borderRadius: 4,
  },
  lbTitle: {
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#8B0000",
  },
  coiRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  coiLabel: {
    fontSize: 10,
    fontWeight: "bold",
    marginRight: 10,
  },
  coiValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#8B0000",
  },
  coiClassification: {
    fontSize: 9,
    color: "#666",
    marginLeft: 10,
  },

  commonAncestor: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
    padding: 4,
    backgroundColor: "#fff",
    borderRadius: 2,
  },
  ancestorName: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#333",
  },
  ancestorInfo: {
    fontSize: 8,
    color: "#666",
  },

  // Footer
  footer: {
    position: "absolute",
    bottom: 20,
    left: 30,
    right: 30,
    textAlign: "center",
    fontSize: 8,
    color: "#999",
    borderTop: "1 solid #ddd",
    paddingTop: 5,
  },
});

interface PedigreePDFProps {
  pedigree: PedigreeResponse;
  linebreeding: LinebreedingAnalysis;
}

/**
 * Format path notation to human-readable
 */
function formatPath(path: string): string {
  if (!path) return "Target Dog";
  const parts = path.split("").map((char) => (char === "S" ? "Sire" : "Dam"));
  return parts.join("'s ");
}

/**
 * Format date for display
 */
function formatDate(date: Date | string | null): string {
  if (!date) return "Unknown";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * PedigreePDF Document Component
 */
export const PedigreePDF: React.FC<PedigreePDFProps> = ({
  pedigree,
  linebreeding,
}) => {
  const { target, ancestors } = pedigree;
  const commonAncestorNames = new Set(
    linebreeding.common_ancestors.map((a) => a.name),
  );

  // Group ancestors by generation
  const byGeneration: Record<number, typeof ancestors> = {};
  ancestors.forEach((ancestor) => {
    if (!byGeneration[ancestor.gen]) {
      byGeneration[ancestor.gen] = [];
    }
    byGeneration[ancestor.gen]!.push(ancestor);
  });

  // Sort within each generation by path
  Object.values(byGeneration).forEach((gen) => {
    gen.sort((a, b) => a.path.localeCompare(b.path));
  });

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Pedigree Certificate</Text>
          <Text style={styles.subtitle}>{target.name}</Text>
          <Text style={styles.subtitle}>
            Generated:{" "}
            {new Date().toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </Text>
        </View>

        {/* Dog Information */}
        <View style={styles.infoSection}>
          <Text
            style={
              { fontSize: 11, fontWeight: "bold", marginBottom: 6 } as const
            }
          >
            Dog Information
          </Text>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Name:</Text>
            <Text style={styles.infoValue}>{target.name}</Text>
          </View>

          {target.sex && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Sex:</Text>
              <Text style={styles.infoValue}>
                {target.sex === "M" ? "Male" : "Female"}
              </Text>
            </View>
          )}

          {target.date_of_birth && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Date of Birth:</Text>
              <Text style={styles.infoValue}>
                {formatDate(target.date_of_birth)}
              </Text>
            </View>
          )}

          {target.registration_number && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Registration:</Text>
              <Text style={styles.infoValue}>{target.registration_number}</Text>
            </View>
          )}

          {target.titles && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Titles:</Text>
              <Text style={styles.infoValue}>{target.titles}</Text>
            </View>
          )}

          {(target.hip_score || target.elbow_score) && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Health Scores:</Text>
              <Text style={styles.infoValue}>
                {target.hip_score ? `HD: ${target.hip_score}` : ""}
                {target.hip_score && target.elbow_score ? ", " : ""}
                {target.elbow_score ? `ED: ${target.elbow_score}` : ""}
              </Text>
            </View>
          )}
        </View>

        {/* 5-Generation Pedigree */}
        <View style={styles.pedigreeSection}>
          <Text style={styles.sectionTitle}>5-Generation Pedigree</Text>

          {/* Generation 0 - Target */}
          <View style={styles.genContainer}>
            <Text style={styles.genLabel}>Target Dog</Text>
            <View style={styles.dogCard}>
              <Text style={styles.dogName}>{target.name}</Text>
              {target.titles && (
                <Text style={styles.dogDetails}>{target.titles}</Text>
              )}
              {target.registration_number && (
                <Text style={styles.dogDetails}>
                  Reg: {target.registration_number}
                </Text>
              )}
            </View>
          </View>

          {/* Generations 1-5 */}
          {[1, 2, 3, 4, 5].map((gen) => {
            const dogs = byGeneration[gen] || [];
            if (dogs.length === 0) return null;

            return (
              <View key={gen} style={styles.genContainer}>
                <Text style={styles.genLabel}>Generation {gen}</Text>
                {dogs.map((dog, idx) => {
                  const isCommon = commonAncestorNames.has(dog.name);
                  const cardStyle = isCommon
                    ? [styles.dogCard, styles.dogCardLB]
                    : styles.dogCard;
                  return (
                    <View key={`${dog.id}-${idx}`} style={cardStyle}>
                      <View
                        style={
                          {
                            flexDirection: "row",
                            alignItems: "center",
                          } as const
                        }
                      >
                        <Text style={styles.dogName}>{dog.name}</Text>
                        {isCommon && <Text style={styles.lbBadge}>LB</Text>}
                      </View>
                      <Text style={styles.dogPath}>{formatPath(dog.path)}</Text>
                      {dog.titles && (
                        <Text style={styles.dogDetails}>{dog.titles}</Text>
                      )}
                      {(dog.hip_score || dog.elbow_score) && (
                        <Text style={styles.dogDetails}>
                          {dog.hip_score ? `HD: ${dog.hip_score}` : ""}
                          {dog.hip_score && dog.elbow_score ? ", " : ""}
                          {dog.elbow_score ? `ED: ${dog.elbow_score}` : ""}
                        </Text>
                      )}
                    </View>
                  );
                })}
              </View>
            );
          })}
        </View>

        {/* Linebreeding Analysis */}
        <View style={styles.lbSection}>
          <Text style={styles.lbTitle}>Linebreeding Analysis</Text>

          <View style={styles.coiRow}>
            <Text style={styles.coiLabel}>
              Coefficient of Inbreeding (COI):
            </Text>
            <Text style={styles.coiValue}>
              {linebreeding.coi_percentage.toFixed(2)}%
            </Text>
            <Text style={styles.coiClassification}>
              ({linebreeding.coi_classification})
            </Text>
          </View>

          {linebreeding.common_ancestors.length > 0 ? (
            <View>
              <Text
                style={
                  {
                    fontSize: 10,
                    fontWeight: "bold",
                    marginBottom: 6,
                  } as const
                }
              >
                Common Ancestors:
              </Text>
              {linebreeding.common_ancestors
                .slice(0, 5)
                .map((ancestor, idx) => (
                  <View key={idx} style={styles.commonAncestor}>
                    <Text style={styles.ancestorName}>{ancestor.name}</Text>
                    <Text style={styles.ancestorInfo}>
                      Appears {ancestor.occurrence_count}x in gen{" "}
                      {ancestor.generations}
                    </Text>
                  </View>
                ))}
              {linebreeding.common_ancestors.length > 5 && (
                <Text
                  style={
                    { fontSize: 8, color: "#666", marginTop: 4 } as const
                  }
                >
                  ...and {linebreeding.common_ancestors.length - 5} more
                </Text>
              )}
            </View>
          ) : (
            <Text style={{ fontSize: 9, color: "#666" } as const}>
              No common ancestors detected in 5-generation pedigree.
            </Text>
          )}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>
            Rhosyn German Shepherds • www.rhosyngsd.com • Pedigree Certificate
          </Text>
          <Text style={{ marginTop: 2 } as const}>
            This document was generated automatically from the Rhosyn GSD
            pedigree database.
          </Text>
        </View>
      </Page>
    </Document>
  );
};
