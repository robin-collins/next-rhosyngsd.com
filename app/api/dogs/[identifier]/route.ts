import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { cache, dogProfileKey, CACHE_TTL } from "@/lib/cache";
import { DogSchema, type Dog } from "@/lib/schemas/dog";
import { z } from "zod";

/**
 * Dog Photo Type
 */
interface DogPhoto {
  id: number;
  dog_name: string;
  payload_media_id: number;
  description: string | null;
  photo_class: "Content" | "Dogs";
  display_order: number;
  activated: boolean;
}

/**
 * Complete Dog Profile Response
 */
interface DogProfileResponse {
  dog: Dog;
  photos: DogPhoto[];
  sire_link: string | null;
  dam_link: string | null;
}

interface DogUpdateData {
  name: string;
  sex: string | null;
  date_of_birth: string | null;
  registration_number: string | null;
  sire: string | null;
  dam: string | null;
  titles: string | null;
  obedience: string | null;
  grade: string | null;
  classification: string | null;
  certifications: string | null;
  hip_score: string | null;
  elbow_score: string | null;
  hneg: string | null;
  colour: string | null;
  height: string | null;
  eye_colour: string | null;
  owner: string | null;
  breeder: string | null;
  imported: string | null;
  microchip_tattoo: string | null;
  survey_critique: string | null;
  surveyor: string | null;
  faults_virtues: string | null;
  breeding_advice: string | null;
  linebreeding: string | null;
  show_results: string | null;
  is_stud_dog: boolean;
  is_female: boolean;
  is_upcoming: boolean;
  display_order: number;
  activated: boolean;
}

/**
 * Check if identifier is a numeric ID
 */
function isNumericId(identifier: string): boolean {
  return /^\d+$/.test(identifier);
}

/**
 * GET /api/dogs/[identifier]
 * Fetch a dog by either numeric ID or slug
 *
 * - Numeric identifier: Direct ID lookup (for admin)
 * - String slug: Name-based lookup with caching (for public)
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ identifier: string }> },
) {
  try {
    const { identifier } = await context.params;

    // Handle numeric ID lookup (admin use)
    if (isNumericId(identifier)) {
      const dogId = parseInt(identifier);
      const rows = await query(`SELECT * FROM dogs WHERE id = $1`, [dogId]);

      if (rows.length === 0) {
        return NextResponse.json({ error: "Dog not found" }, { status: 404 });
      }

      return NextResponse.json({ dog: rows[0] });
    }

    // Handle slug-based lookup (public use)
    const slug = identifier;
    const dogName = slug.replace(/-/g, " ");

    // Try to get from cache first
    const cacheKey = dogProfileKey(slug);
    const cached = await cache.get<DogProfileResponse>(cacheKey);

    if (cached) {
      return NextResponse.json({
        ...cached,
        cached: true,
      });
    }

    // Query to get dog data
    const dogQuery = `
      SELECT
        id,
        name,
        sex,
        date_of_birth,
        registration_number,
        sire,
        dam,
        titles,
        obedience,
        grade,
        classification,
        certifications,
        hip_score,
        elbow_score,
        hneg,
        colour,
        height,
        eye_colour,
        owner,
        breeder,
        imported,
        microchip_tattoo,
        survey_critique,
        surveyor,
        faults_virtues,
        breeding_advice,
        linebreeding,
        show_results,
        is_stud_dog,
        is_female,
        is_upcoming,
        display_order,
        activated,
        created_at,
        updated_at
      FROM dogs
      WHERE normalize_dog_name(name) = normalize_dog_name($1)
        AND activated = TRUE
      LIMIT 1
    `;

    const dogRows = await query<Dog>(dogQuery, [dogName]);

    if (dogRows.length === 0) {
      return NextResponse.json({ error: "Dog not found" }, { status: 404 });
    }

    const dog = DogSchema.parse(dogRows[0]);

    // Query to get photos
    const photosQuery = `
      SELECT
        id,
        dog_name,
        payload_media_id,
        description,
        photo_class,
        display_order,
        activated
      FROM dog_photos
      WHERE normalize_dog_name(dog_name) = normalize_dog_name($1)
        AND activated = TRUE
      ORDER BY display_order, id
    `;

    const photosRows = await query<DogPhoto>(photosQuery, [dog.name]);

    // Generate slugs for sire and dam links
    const slugify = (name: string | null | undefined): string | null => {
      if (!name) return null;
      return name
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^\w\-]+/g, "")
        .replace(/\-\-+/g, "-")
        .replace(/^-+/, "")
        .replace(/-+$/, "");
    };

    const sireLink = slugify(dog.sire);
    const damLink = slugify(dog.dam);

    const response: DogProfileResponse = {
      dog,
      photos: photosRows,
      sire_link: sireLink,
      dam_link: damLink,
    };

    // Cache for 1 hour
    await cache.set(cacheKey, response, CACHE_TTL.MEDIUM);

    return NextResponse.json(response);
  } catch (error) {
    console.error("[API] Error fetching dog:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid dog data", details: error.issues },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { error: "Failed to fetch dog" },
      { status: 500 },
    );
  }
}

/**
 * PUT /api/dogs/[identifier]
 * Update a dog by numeric ID (admin use only)
 */
export async function PUT(
  request: Request,
  context: { params: Promise<{ identifier: string }> },
) {
  try {
    const { identifier } = await context.params;

    if (!isNumericId(identifier)) {
      return NextResponse.json(
        { error: "Dog updates require a numeric ID" },
        { status: 400 },
      );
    }

    const dogId = parseInt(identifier);
    const body: DogUpdateData = await request.json();

    // Validate required fields
    if (!body.name || body.name.trim() === "") {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const rows = await query(
      `UPDATE dogs SET
        name = $1,
        sex = $2,
        date_of_birth = $3,
        registration_number = $4,
        sire = $5,
        dam = $6,
        titles = $7,
        obedience = $8,
        grade = $9,
        classification = $10,
        certifications = $11,
        hip_score = $12,
        elbow_score = $13,
        hneg = $14,
        colour = $15,
        height = $16,
        eye_colour = $17,
        owner = $18,
        breeder = $19,
        imported = $20,
        microchip_tattoo = $21,
        survey_critique = $22,
        surveyor = $23,
        faults_virtues = $24,
        breeding_advice = $25,
        linebreeding = $26,
        show_results = $27,
        is_stud_dog = $28,
        is_female = $29,
        is_upcoming = $30,
        display_order = $31,
        activated = $32,
        updated_at = NOW()
      WHERE id = $33
      RETURNING *`,
      [
        body.name,
        body.sex || null,
        body.date_of_birth || null,
        body.registration_number || null,
        body.sire || null,
        body.dam || null,
        body.titles || null,
        body.obedience || null,
        body.grade || null,
        body.classification || null,
        body.certifications || null,
        body.hip_score || null,
        body.elbow_score || null,
        body.hneg || null,
        body.colour || null,
        body.height || null,
        body.eye_colour || null,
        body.owner || null,
        body.breeder || null,
        body.imported || null,
        body.microchip_tattoo || null,
        body.survey_critique || null,
        body.surveyor || null,
        body.faults_virtues || null,
        body.breeding_advice || null,
        body.linebreeding || null,
        body.show_results || null,
        body.is_stud_dog,
        body.is_female,
        body.is_upcoming,
        body.display_order,
        body.activated,
        dogId,
      ],
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: "Dog not found" }, { status: 404 });
    }

    return NextResponse.json({ dog: rows[0] });
  } catch (error) {
    console.error("Error updating dog:", error);
    return NextResponse.json(
      { error: "Failed to update dog" },
      { status: 500 },
    );
  }
}
