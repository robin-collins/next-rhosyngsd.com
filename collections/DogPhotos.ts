import type { CollectionConfig } from "payload";

export const DogPhotos: CollectionConfig = {
  slug: "dog-photos",
  admin: {
    useAsTitle: "dogName",
    description: "Photo gallery for individual dogs",
    defaultColumns: ["dogName", "dogId", "displayOrder", "caption"],
    group: "Dogs",
  },
  access: {
    read: () => true, // Public read access for dog photos
    create: ({ req: { user } }) => !!user,
    update: ({ req: { user } }) => !!user,
    delete: ({ req: { user } }) => user?.role === "admin",
  },
  upload: {
    staticDir: "../uploads/dogs",
    imageSizes: [
      {
        name: "thumbnail",
        width: 400,
        height: 400,
        position: "centre",
      },
      {
        name: "carousel",
        width: 1200,
        height: 800,
        position: "centre",
      },
      {
        name: "fullsize",
        width: 2400,
        height: 1600,
        position: "centre",
      },
    ],
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
  },
  hooks: {
    beforeChange: [
      async ({ data, req }) => {
        if (data?.dogName) {
          // Query PostgreSQL to get dog ID from name using raw query
          const dogName = data.dogName;
          const result = await req.payload.db.drizzle.execute({
            sql: "SELECT id FROM dogs WHERE name = $1 AND activated = TRUE LIMIT 1",
            params: [dogName],
          } as unknown as Parameters<typeof req.payload.db.drizzle.execute>[0]);
          const rows = (result as unknown as { rows?: { id: number }[] }).rows;
          if (rows?.[0]) {
            data.dogId = rows[0].id;
          }
        }
        return data;
      },
    ],
  },
  fields: [
    {
      name: "dogName",
      type: "text",
      required: true,
      admin: {
        description: "Enter the dog name exactly as it appears in the database",
        components: {
          Field: "@/components/admin/DogTypeaheadField",
        },
      },
    },
    {
      name: "dogId",
      type: "number",
      admin: {
        readOnly: true,
        description: "Auto-populated from dog name lookup",
      },
    },
    {
      name: "displayOrder",
      type: "number",
      defaultValue: 0,
      admin: {
        description: "Order in photo carousel (lower numbers appear first)",
      },
    },
    {
      name: "caption",
      type: "text",
      admin: {
        description: "Optional caption for the photo",
      },
    },
  ],
};
