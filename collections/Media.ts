import type { CollectionConfig } from "payload";

export const Media: CollectionConfig = {
  slug: "media",
  admin: {
    useAsTitle: "alt",
    description: "Image storage with automatic watermarking for dog photos",
  },
  access: {
    read: () => true, // Public read access for images
    create: ({ req: { user } }) => !!user,
    update: ({ req: { user } }) => !!user,
    delete: ({ req: { user } }) => user?.role === "admin",
  },
  upload: {
    staticDir: "uploads",
    imageSizes: [
      {
        name: "thumbnail",
        width: 400,
        height: 300,
        position: "centre",
      },
      {
        name: "card",
        width: 768,
        height: 576,
        position: "centre",
      },
      {
        name: "feature",
        width: 1200,
        height: 900,
        position: "centre",
      },
    ],
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
  },
  fields: [
    {
      name: "alt",
      type: "text",
      required: true,
      localized: false,
    },
    {
      name: "caption",
      type: "text",
      localized: false,
    },
    {
      name: "watermarked",
      type: "checkbox",
      label: "Apply Watermark",
      defaultValue: true,
      admin: {
        description:
          "Automatically apply Rhosyn kennel watermark to this image",
      },
    },
  ],
};
