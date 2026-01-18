import type { CollectionConfig } from "payload";

export const Testimonials: CollectionConfig = {
  slug: "testimonials",
  admin: {
    useAsTitle: "authorName",
    group: "Site Content",
    description: "Customer testimonials for carousel display",
    defaultColumns: ["authorName", "type", "featured", "sortOrder"],
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => user?.role === "admin",
    update: ({ req: { user } }) => user?.role === "admin",
    delete: ({ req: { user } }) => user?.role === "admin",
  },
  fields: [
    {
      name: "quote",
      type: "textarea",
      required: true,
      admin: {
        description: "The testimonial text",
      },
    },
    {
      name: "authorName",
      type: "text",
      required: true,
      admin: {
        description: "Customer name (e.g., 'The Mitchell Family')",
      },
    },
    {
      name: "location",
      type: "text",
      admin: {
        description: "Location (e.g., 'Adelaide, South Australia')",
      },
    },
    {
      name: "type",
      type: "select",
      required: true,
      options: [
        { label: "Companion", value: "companion" },
        { label: "Show", value: "show" },
        { label: "Breeder", value: "breeder" },
        { label: "Working", value: "working" },
      ],
      defaultValue: "companion",
      admin: {
        description: "Type of customer",
      },
    },
    {
      name: "avatar",
      type: "upload",
      relationTo: "media",
      admin: {
        description: "Optional customer photo",
      },
    },
    {
      name: "featured",
      type: "checkbox",
      defaultValue: false,
      admin: {
        description: "Show on homepage carousel",
      },
    },
    {
      name: "sortOrder",
      type: "number",
      required: true,
      defaultValue: 0,
      admin: {
        description: "Display order (lower numbers appear first)",
      },
    },
  ],
  defaultSort: "sortOrder",
};
