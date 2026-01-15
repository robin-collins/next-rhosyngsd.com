/**
 * Dog Photos Helper Functions
 * Utilities for fetching dog photos from PayloadCMS
 */

import { getPayload } from "payload";
import config from "@payload-config";

export interface DogPhotoData {
  id: string | number;
  url: string;
  thumbnailUrl?: string;
  carouselUrl?: string;
  fullsizeUrl?: string;
  caption?: string | null;
  displayOrder: number;
  width?: number;
  height?: number;
}

/**
 * Fetch dog photos from PayloadCMS by dog name
 * @param dogName - The exact name of the dog (as stored in the database)
 * @returns Array of photo data sorted by display order
 */
export async function getDogPhotos(dogName: string): Promise<DogPhotoData[]> {
  try {
    const payload = await getPayload({ config });

    const result = await payload.find({
      collection: "dog-photos",
      where: {
        dogName: { equals: dogName },
      },
      sort: "displayOrder",
      limit: 100, // Reasonable limit for dog photos
    });

    return result.docs.map((photo) => {
      // PayloadCMS stores upload data in the document
      const photoData = photo as unknown as {
        url?: string;
        sizes?: {
          thumbnail?: { url?: string };
          carousel?: { url?: string };
          fullsize?: { url?: string };
        };
        caption?: string;
        displayOrder?: number;
        width?: number;
        height?: number;
      };

      return {
        id: photo.id,
        url: typeof photoData.url === "string" ? photoData.url : "",
        thumbnailUrl: photoData.sizes?.thumbnail?.url,
        carouselUrl: photoData.sizes?.carousel?.url,
        fullsizeUrl: photoData.sizes?.fullsize?.url,
        caption: photoData.caption || null,
        displayOrder: photoData.displayOrder || 0,
        width: photoData.width,
        height: photoData.height,
      };
    });
  } catch (error) {
    console.error("[getDogPhotos] Error fetching photos:", error);
    return [];
  }
}

/**
 * Fetch dog photos by dog ID
 * First looks up the dog name from the database, then fetches photos
 * @param dogId - The dog's database ID
 * @returns Array of photo data sorted by display order
 */
export async function getDogPhotosByDogId(
  dogId: number,
): Promise<DogPhotoData[]> {
  try {
    const payload = await getPayload({ config });

    const result = await payload.find({
      collection: "dog-photos",
      where: {
        dogId: { equals: dogId },
      },
      sort: "displayOrder",
      limit: 100,
    });

    return result.docs.map((photo) => {
      const photoData = photo as unknown as {
        url?: string;
        sizes?: {
          thumbnail?: { url?: string };
          carousel?: { url?: string };
          fullsize?: { url?: string };
        };
        caption?: string;
        displayOrder?: number;
        width?: number;
        height?: number;
      };

      return {
        id: photo.id,
        url: typeof photoData.url === "string" ? photoData.url : "",
        thumbnailUrl: photoData.sizes?.thumbnail?.url,
        carouselUrl: photoData.sizes?.carousel?.url,
        fullsizeUrl: photoData.sizes?.fullsize?.url,
        caption: photoData.caption || null,
        displayOrder: photoData.displayOrder || 0,
        width: photoData.width,
        height: photoData.height,
      };
    });
  } catch (error) {
    console.error("[getDogPhotosByDogId] Error fetching photos:", error);
    return [];
  }
}
