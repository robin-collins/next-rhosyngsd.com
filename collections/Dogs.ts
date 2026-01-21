import type { CollectionConfig, CollectionSlug } from "payload";

/**
 * Dogs Collection
 *
 * Primary collection for all animal records (~53,000 entries).
 * Migrated from PostgreSQL public.dogs table.
 *
 * Field Organization (Admin Tabs):
 * - Identity: name, sex, dob, registration
 * - Lineage: sire, dam (self-referencing relationships)
 * - Health: hip/elbow scores, haemophilia status
 * - Achievements: titles, obedience, grade, classification
 * - Physical: colour, height, eye colour
 * - Ownership: owner, breeder, imported, microchip
 * - Evaluation: survey critique, faults/virtues, breeding advice
 * - Settings: featured flags, display order, activation
 */
export const Dogs: CollectionConfig = {
  slug: "dogs",
  labels: {
    singular: "Dog",
    plural: "Dogs",
  },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "sex", "dateOfBirth", "isStudDog", "isFemale"],
    group: "Dogs",
    description: "Pedigree database with 53,000+ animal records",
    listSearchableFields: ["name", "registrationNumber"],
    pagination: {
      defaultLimit: 50,
      limits: [25, 50, 100],
    },
  },
  access: {
    read: () => true, // Public read for pedigree lookup
    create: ({ req: { user } }) => !!user,
    update: ({ req: { user } }) => !!user,
    delete: ({ req: { user } }) => user?.role === "admin",
  },
  // Note: Database indexes are created via migration scripts
  // See reference/schema.sql for index definitions
  fields: [
    // =========================================================================
    // IDENTITY TAB
    // =========================================================================
    {
      type: "tabs",
      tabs: [
        {
          label: "Identity",
          description: "Core identification information",
          fields: [
            {
              name: "name",
              type: "text",
              required: true,
              unique: true,
              maxLength: 200,
              admin: {
                description: "Full registered name of the dog",
              },
            },
            {
              type: "row",
              fields: [
                {
                  name: "sex",
                  type: "select",
                  options: [
                    { label: "Male", value: "M" },
                    { label: "Female", value: "F" },
                  ],
                  admin: {
                    width: "25%",
                  },
                },
                {
                  name: "dateOfBirth",
                  type: "date",
                  admin: {
                    width: "25%",
                    date: {
                      pickerAppearance: "dayOnly",
                      displayFormat: "dd/MM/yyyy",
                    },
                  },
                },
                {
                  name: "registrationNumber",
                  type: "text",
                  maxLength: 50,
                  admin: {
                    width: "50%",
                    description: "Kennel club registration number",
                  },
                },
              ],
            },
            {
              name: "microchipTattoo",
              type: "text",
              admin: {
                description: "Microchip or tattoo identification",
              },
            },
          ],
        },

        // =========================================================================
        // LINEAGE TAB
        // =========================================================================
        {
          label: "Lineage",
          description: "Parent information for pedigree",
          fields: [
            {
              name: "sire",
              type: "relationship",
              // Self-referencing relationship - cast required until types are regenerated
              relationTo: "dogs" as CollectionSlug,
              hasMany: false,
              admin: {
                description: "Father (male parent)",
                allowCreate: false,
              },
              filterOptions: {
                sex: { equals: "M" },
                activated: { equals: true },
              },
            },
            {
              name: "dam",
              type: "relationship",
              // Self-referencing relationship - cast required until types are regenerated
              relationTo: "dogs" as CollectionSlug,
              hasMany: false,
              admin: {
                description: "Mother (female parent)",
                allowCreate: false,
              },
              filterOptions: {
                sex: { equals: "F" },
                activated: { equals: true },
              },
            },
            {
              name: "linebreeding",
              type: "textarea",
              admin: {
                description:
                  "Pre-calculated linebreeding information (auto-generated)",
                readOnly: true,
              },
            },
          ],
        },

        // =========================================================================
        // HEALTH TAB
        // =========================================================================
        {
          label: "Health",
          description: "Health test results and certifications",
          fields: [
            {
              type: "row",
              fields: [
                {
                  name: "hipScore",
                  type: "text",
                  maxLength: 50,
                  admin: {
                    width: "33%",
                    description: "Hip dysplasia score (e.g., 5:4)",
                  },
                },
                {
                  name: "elbowScore",
                  type: "text",
                  maxLength: 50,
                  admin: {
                    width: "33%",
                    description: "Elbow dysplasia score (e.g., 0:0)",
                  },
                },
                {
                  name: "hneg",
                  type: "text",
                  maxLength: 50,
                  admin: {
                    width: "33%",
                    description: "Haemophilia negative status",
                  },
                },
              ],
            },
            {
              name: "certifications",
              type: "text",
              maxLength: 100,
              admin: {
                description: "Health certifications (DM, CDRM, etc.)",
              },
            },
          ],
        },

        // =========================================================================
        // ACHIEVEMENTS TAB
        // =========================================================================
        {
          label: "Achievements",
          description: "Titles, grades, and show results",
          fields: [
            {
              type: "row",
              fields: [
                {
                  name: "titles",
                  type: "text",
                  maxLength: 100,
                  admin: {
                    width: "50%",
                    description: "Championship titles (e.g., Ch, VA)",
                  },
                },
                {
                  name: "obedience",
                  type: "text",
                  maxLength: 50,
                  admin: {
                    width: "50%",
                    description: "Obedience qualifications",
                  },
                },
              ],
            },
            {
              type: "row",
              fields: [
                {
                  name: "grade",
                  type: "select",
                  options: [
                    { label: "Excellent (Ex)", value: "Ex" },
                    { label: "Very Good (VG)", value: "VG" },
                    { label: "Good (G)", value: "G" },
                    { label: "Sufficient (Suff)", value: "Suff" },
                  ],
                  admin: {
                    width: "50%",
                    description: "Breed survey grade",
                  },
                },
                {
                  name: "classification",
                  type: "text",
                  maxLength: 50,
                  admin: {
                    width: "50%",
                    description: "Show classification",
                  },
                },
              ],
            },
            {
              name: "showResults",
              type: "textarea",
              admin: {
                description: "Free-form show results and placings",
              },
            },
          ],
        },

        // =========================================================================
        // PHYSICAL TAB
        // =========================================================================
        {
          label: "Physical",
          description: "Physical characteristics",
          fields: [
            {
              name: "colour",
              type: "text",
              admin: {
                description: "Coat colour and pattern",
              },
            },
            {
              type: "row",
              fields: [
                {
                  name: "height",
                  type: "text",
                  admin: {
                    width: "50%",
                    description: "Height measurement",
                  },
                },
                {
                  name: "eyeColour",
                  type: "text",
                  admin: {
                    width: "50%",
                    description: "Eye colour",
                  },
                },
              ],
            },
          ],
        },

        // =========================================================================
        // OWNERSHIP TAB
        // =========================================================================
        {
          label: "Ownership",
          description: "Owner and breeder information",
          fields: [
            {
              name: "owner",
              type: "textarea",
              admin: {
                description: "Current owner(s)",
              },
            },
            {
              name: "breeder",
              type: "textarea",
              admin: {
                description: "Breeder information",
              },
            },
            {
              name: "imported",
              type: "text",
              admin: {
                description: "Import information (country of origin)",
              },
            },
          ],
        },

        // =========================================================================
        // EVALUATION TAB
        // =========================================================================
        {
          label: "Evaluation",
          description: "Breed survey and professional evaluation",
          fields: [
            {
              name: "surveyCritique",
              type: "textarea",
              admin: {
                description: "Full breed survey critique",
              },
            },
            {
              name: "surveyor",
              type: "text",
              admin: {
                description: "Name of surveyor/judge",
              },
            },
            {
              name: "faultsVirtues",
              type: "textarea",
              admin: {
                description: "Notable faults and virtues",
              },
            },
            {
              name: "breedingAdvice",
              type: "textarea",
              admin: {
                description: "Breeding recommendations (publicly displayed)",
              },
            },
          ],
        },

        // =========================================================================
        // SETTINGS TAB
        // =========================================================================
        {
          label: "Settings",
          description: "Display and feature settings",
          fields: [
            {
              type: "row",
              fields: [
                {
                  name: "isStudDog",
                  type: "checkbox",
                  defaultValue: false,
                  admin: {
                    width: "25%",
                    description: "Featured stud dog",
                  },
                },
                {
                  name: "isFemale",
                  type: "checkbox",
                  defaultValue: false,
                  admin: {
                    width: "25%",
                    description: "Featured breeding female",
                  },
                },
                {
                  name: "isUpcoming",
                  type: "checkbox",
                  defaultValue: false,
                  admin: {
                    width: "25%",
                    description: "Upcoming/featured listing",
                  },
                },
                {
                  name: "activated",
                  type: "checkbox",
                  defaultValue: true,
                  admin: {
                    width: "25%",
                    description: "Active record (uncheck to soft delete)",
                  },
                },
              ],
            },
            {
              name: "displayOrder",
              type: "number",
              defaultValue: 100,
              admin: {
                description: "Sort order for featured listings (lower = first)",
              },
            },
          ],
        },
      ],
    },

    // =========================================================================
    // LEGACY FIELD MAPPINGS (for migration compatibility)
    // Store original PostgreSQL field names for reference during migration
    // =========================================================================
    {
      name: "legacyId",
      type: "number",
      admin: {
        hidden: true,
        description: "Original PostgreSQL ID for migration tracking",
      },
    },
  ],
  timestamps: true,
};
