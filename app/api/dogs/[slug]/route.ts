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

/**
 * GET /api/dogs/[slug]
 * Fetch a complete dog profile by slug
 *
 * Features:
 * - Dog data with all fields
 * - Associated photos from dog_photos table
 * - Sire and dam slugified for linking
 * - Caches for 1 hour
 * - Uses normalize_dog_name() for matching
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;

    // Convert slug to dog name (replace hyphens with spaces)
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
      return NextResponse.json(
        { error: "Dog not found" },
        { status: 404 }
      );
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
    console.error("[API] Error fetching dog profile:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid dog data", details: error.issues },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "Failed to fetch dog profile" },
      { status: 500 }
    );
  }
}
