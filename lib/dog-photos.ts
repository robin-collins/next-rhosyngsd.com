/**
 * Dog Photos Helper Functions
 * Utilities for fetching dog photos from PayloadCMS
 */

import { getPayload } from "payload";
import config from "@payload-config";

/**
 * Convert an absolute PayloadCMS URL to a relative path.
 * PayloadCMS prefixes URLs with PAYLOAD_PUBLIC_SERVER_URL (e.g.
 * https://rhosyngsd.com), but we want relative paths so next/image
 * works in both dev and production.
 */
function toRelativeUrl(url: string | undefined): string | undefined {
  if (!url) return url;
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
}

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
        url:
          typeof photoData.url === "string"
            ? (toRelativeUrl(photoData.url) ?? "")
            : "",
        thumbnailUrl: toRelativeUrl(photoData.sizes?.thumbnail?.url),
        carouselUrl: toRelativeUrl(photoData.sizes?.carousel?.url),
        fullsizeUrl: toRelativeUrl(photoData.sizes?.fullsize?.url),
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
 * Fetch ONE primary photo per dog for a batch of dog names.
 * Returns a Map keyed by the exact `dogName` passed in (not normalized).
 * Used by the pedigree page to decorate ancestor nodes with a small image
 * without firing one request per node.
 */
export async function getPrimaryPhotosByDogNames(
  dogNames: string[],
): Promise<Map<string, DogPhotoData>> {
  const result = new Map<string, DogPhotoData>();
  if (dogNames.length === 0) return result;

  try {
    const payload = await getPayload({ config });
    const { docs } = await payload.find({
      collection: "dog-photos",
      where: {
        dogName: { in: Array.from(new Set(dogNames)) },
      },
      sort: "displayOrder",
      limit: dogNames.length * 5, // Plenty of headroom per dog
    });

    // Take the first (lowest displayOrder) photo per dog
    for (const photo of docs) {
      const pd = photo as unknown as {
        dogName?: string;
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
      if (!pd.dogName || result.has(pd.dogName)) continue;

      result.set(pd.dogName, {
        id: photo.id,
        url:
          typeof pd.url === "string"
            ? (toRelativeUrl(pd.url) ?? "")
            : "",
        thumbnailUrl: toRelativeUrl(pd.sizes?.thumbnail?.url),
        carouselUrl: toRelativeUrl(pd.sizes?.carousel?.url),
        fullsizeUrl: toRelativeUrl(pd.sizes?.fullsize?.url),
        caption: pd.caption || null,
        displayOrder: pd.displayOrder || 0,
        width: pd.width,
        height: pd.height,
      });
    }
  } catch (error) {
    console.error("[getPrimaryPhotosByDogNames] Error:", error);
  }

  return result;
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
        url:
          typeof photoData.url === "string"
            ? (toRelativeUrl(photoData.url) ?? "")
            : "",
        thumbnailUrl: toRelativeUrl(photoData.sizes?.thumbnail?.url),
        carouselUrl: toRelativeUrl(photoData.sizes?.carousel?.url),
        fullsizeUrl: toRelativeUrl(photoData.sizes?.fullsize?.url),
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
