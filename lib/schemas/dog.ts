import { z } from "zod";

/**
 * Dog Sex Enum
 */
export const DogSexSchema = z.enum(["M", "F"], {
  message: "Sex must be 'M' (Male) or 'F' (Female)",
});

/**
 * Dog Grade Enum - Common breed survey grades
 */
export const DogGradeSchema = z.enum(["Ex", "VG", "G", "SG", "P"], {
  message:
    "Grade must be one of: Ex (Excellent), VG (Very Good), G (Good), SG (Satisfactory Good), P (Promising)",
});

/**
 * Base Dog Schema - Core dog record
 * Matches the 'dogs' table in PostgreSQL
 */
export const DogSchema = z.object({
  // Core Identity
  id: z.number().int().positive().optional(),
  name: z
    .string()
    .min(1, "Dog name is required")
    .max(200, "Name must be 200 characters or less")
    .trim(),
  sex: DogSexSchema.nullable().optional(),
  date_of_birth: z.coerce.date().nullable().optional(),
  registration_number: z
    .string()
    .max(50, "Registration number must be 50 characters or less")
    .trim()
    .nullable()
    .optional(),

  // Lineage (name-based references)
  sire: z
    .string()
    .max(200, "Sire name must be 200 characters or less")
    .trim()
    .nullable()
    .optional(),
  dam: z
    .string()
    .max(200, "Dam name must be 200 characters or less")
    .trim()
    .nullable()
    .optional(),

  // Titles & Achievements
  titles: z
    .string()
    .max(100, "Titles must be 100 characters or less")
    .nullable()
    .optional(),
  obedience: z
    .string()
    .max(50, "Obedience must be 50 characters or less")
    .nullable()
    .optional(),
  grade: z
    .string()
    .max(50, "Grade must be 50 characters or less")
    .nullable()
    .optional(),
  classification: z
    .string()
    .max(50, "Classification must be 50 characters or less")
    .nullable()
    .optional(),
  certifications: z
    .string()
    .max(100, "Certifications must be 100 characters or less")
    .nullable()
    .optional(),

  // Health Scores
  hip_score: z
    .string()
    .max(50, "Hip score must be 50 characters or less")
    .nullable()
    .optional(),
  elbow_score: z
    .string()
    .max(50, "Elbow score must be 50 characters or less")
    .nullable()
    .optional(),
  hneg: z
    .string()
    .max(50, "Haemophilia status must be 50 characters or less")
    .nullable()
    .optional(),

  // Physical Characteristics
  colour: z.string().nullable().optional(),
  height: z.string().nullable().optional(),
  eye_colour: z.string().nullable().optional(),

  // Ownership & Origin
  owner: z.string().nullable().optional(),
  breeder: z.string().nullable().optional(),
  imported: z.string().nullable().optional(),
  microchip_tattoo: z.string().nullable().optional(),

  // Critique & Evaluation
  survey_critique: z.string().nullable().optional(),
  surveyor: z.string().nullable().optional(),
  faults_virtues: z.string().nullable().optional(),
  breeding_advice: z.string().nullable().optional(),
  linebreeding: z.string().nullable().optional(),
  show_results: z.string().nullable().optional(),

  // Featured Listing Flags
  is_stud_dog: z.boolean().default(false),
  is_female: z.boolean().default(false),
  is_upcoming: z.boolean().default(false),
  display_order: z.number().int().default(100),

  // Record Status
  activated: z.boolean().default(true),

  // Timestamps
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
});

/**
 * Pedigree Node Schema - Dog in pedigree tree
 * Includes generation information for tree rendering
 */
export const PedigreeNodeSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  sex: DogSexSchema.nullable().optional(),
  date_of_birth: z.coerce.date().nullable().optional(),
  registration_number: z.string().nullable().optional(),
  titles: z.string().nullable().optional(),
  obedience: z.string().nullable().optional(),
  grade: z.string().nullable().optional(),
  classification: z.string().nullable().optional(),
  certifications: z.string().nullable().optional(),
  hip_score: z.string().nullable().optional(),
  elbow_score: z.string().nullable().optional(),
  hneg: z.string().nullable().optional(),
  sire: z.string().nullable().optional(),
  dam: z.string().nullable().optional(),

  // Pedigree-specific fields
  path: z.string(), // e.g., "SSD" for sire's sire's dam
  gen: z.number().int().min(0).max(5), // Generation: 0 = target, 1-5 = ancestors

  // Photo reference
  primary_photo_id: z.number().int().nullable().optional(),
});

/**
 * Linebreeding Entry Schema
 * Represents an ancestor appearing on BOTH sire and dam sides of the pedigree.
 * lb_gens uses the canonical breeder notation "<sire_gens>-<dam_gens>",
 * e.g. "3-3" (Vegas du Haut Mansard) or "3,5-5" (Karma v Ochsentor).
 */
export const LinebreedingEntrySchema = z.object({
  name: z.string(),
  lb_gens: z.string(),
  min_gen: z.number().int().min(1).max(5),
});

/**
 * Full Pedigree Response Schema
 */
export const PedigreeResponseSchema = z.object({
  target: PedigreeNodeSchema,
  ancestors: z.array(PedigreeNodeSchema),
  linebreeding: z.array(LinebreedingEntrySchema),
  linebreeding_summary: z.string(),
});

/**
 * Search Query Schema - Dog search input
 */
export const SearchQuerySchema = z.object({
  query: z
    .string()
    .min(1, "Search query is required")
    .max(200, "Search query must be 200 characters or less")
    .trim(),
  sex: DogSexSchema.nullable().optional(),
  is_stud_dog: z.boolean().optional(),
  is_female: z.boolean().optional(),
  is_upcoming: z.boolean().optional(),
  search_sire: z.string().trim().nullable().optional(), // Progeny search
  search_dam: z.string().trim().nullable().optional(), // Progeny search
  search_siblings: z.boolean().optional(), // Find siblings of query
  activated: z.boolean().default(true),
  fuzzy: z.boolean().default(true), // Use trigram fuzzy matching
  similarity_threshold: z.number().min(0).max(1).default(0.3),
});

/**
 * Dog Photo Schema
 */
export const DogPhotoSchema = z.object({
  id: z.number().int().positive().optional(),
  dog_name: z
    .string()
    .min(1, "Dog name is required")
    .max(200, "Dog name must be 200 characters or less")
    .trim(),
  payload_media_id: z
    .number()
    .int()
    .positive("PayloadCMS media ID is required"),
  description: z.string().nullable().optional(),
  photo_class: z
    .enum(["Content", "Dogs"], {
      message: "Photo class must be 'Content' or 'Dogs'",
    })
    .default("Dogs"),
  display_order: z.number().int().default(0),
  activated: z.boolean().default(true),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
});

/**
 * Dog Create Input Schema - For creating new dogs
 * Makes id optional and enforces required fields
 */
export const DogCreateSchema = DogSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
});

/**
 * Dog Update Input Schema - For updating dogs
 * All fields optional except id
 */
export const DogUpdateSchema = DogSchema.partial().required({ id: true });

/**
 * Dog Search Result Schema
 */
export const DogSearchResultSchema = z.object({
  dog: DogSchema,
  similarity_score: z.number().min(0).max(1).nullable().optional(),
  match_type: z.enum(["exact", "partial", "fuzzy", "progeny", "sibling"]),
});

/**
 * Sibling Category Schema
 * Defines the type of sibling relationship
 */
export const SiblingCategorySchema = z.enum(["full", "paternal", "maternal"], {
  message:
    "Sibling category must be 'full' (same sire and dam), 'paternal' (same sire), or 'maternal' (same dam)",
});

/**
 * Sibling Entry Schema
 * Represents a dog's sibling with relationship information
 */
export const SiblingEntrySchema = z.object({
  dog: DogSchema,
  category: SiblingCategorySchema,
  shared_sire: z.string().nullable().optional(),
  shared_dam: z.string().nullable().optional(),
});

/**
 * Siblings Response Schema
 * Full response for sibling search endpoint
 */
export const SiblingsResponseSchema = z.object({
  target_dog: z.object({
    id: z.number(),
    name: z.string(),
    sire: z.string().nullable().optional(),
    dam: z.string().nullable().optional(),
  }),
  full_siblings: z.array(DogSchema),
  paternal_half_siblings: z.array(DogSchema),
  maternal_half_siblings: z.array(DogSchema),
  counts: z.object({
    full: z.number().int().min(0),
    paternal: z.number().int().min(0),
    maternal: z.number().int().min(0),
    total: z.number().int().min(0),
  }),
});

/**
 * Progeny Response Schema
 * Response format for the progeny API endpoint
 */
export const ProgenyResponseSchema = z.object({
  progeny: z.array(DogSchema),
  total: z.number().int().min(0),
  page: z.number().int().min(1),
  limit: z.number().int().min(1).max(100),
  totalPages: z.number().int().min(0),
  /** Map of dog name → primary photo URL (thumbnail). Missing keys = no photo. */
  photos: z.record(z.string(), z.string()).optional(),
  cached: z.boolean().optional(),
});

/**
 * Type Exports - Infer TypeScript types from schemas
 */
export type DogSex = z.infer<typeof DogSexSchema>;
export type DogGrade = z.infer<typeof DogGradeSchema>;
export type Dog = z.infer<typeof DogSchema>;
export type PedigreeNode = z.infer<typeof PedigreeNodeSchema>;
export type LinebreedingEntry = z.infer<typeof LinebreedingEntrySchema>;
export type PedigreeResponse = z.infer<typeof PedigreeResponseSchema>;
export type SearchQuery = z.infer<typeof SearchQuerySchema>;
export type DogPhoto = z.infer<typeof DogPhotoSchema>;
export type DogCreate = z.infer<typeof DogCreateSchema>;
export type DogUpdate = z.infer<typeof DogUpdateSchema>;
export type DogSearchResult = z.infer<typeof DogSearchResultSchema>;
export type SiblingCategory = z.infer<typeof SiblingCategorySchema>;
export type SiblingEntry = z.infer<typeof SiblingEntrySchema>;
export type SiblingsResponse = z.infer<typeof SiblingsResponseSchema>;
export type ProgenyResponse = z.infer<typeof ProgenyResponseSchema>;
