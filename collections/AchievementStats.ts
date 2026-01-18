import type { CollectionConfig } from "payload";

export const AchievementStats: CollectionConfig = {
  slug: "achievement-stats",
  admin: {
    useAsTitle: "label",
    group: "Site Content",
    description: "Achievement statistics displayed with animated counters",
    defaultColumns: ["icon", "number", "suffix", "label", "sortOrder"],
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => user?.role === "admin",
    update: ({ req: { user } }) => user?.role === "admin",
    delete: ({ req: { user } }) => user?.role === "admin",
  },
  fields: [
    {
      name: "icon",
      type: "select",
      required: true,
      options: [
        { label: "Calendar", value: "calendar" },
        { label: "Rosette", value: "rosette" },
        { label: "Trophy", value: "trophy" },
        { label: "Medal", value: "medal" },
        { label: "Certificate", value: "certificate" },
        { label: "Star", value: "star" },
        { label: "Shield Check", value: "shield-check" },
      ],
      admin: {
        description: "Icon displayed with the stat",
      },
    },
    {
      name: "number",
      type: "number",
      required: true,
      admin: {
        description: "Target count for animation (e.g., 50, 90, 7)",
      },
    },
    {
      name: "suffix",
      type: "text",
      admin: {
        description: "Optional suffix (e.g., '+' for '50+')",
      },
    },
    {
      name: "label",
      type: "text",
      required: true,
      admin: {
        description: "Description text (e.g., 'Years of Excellence')",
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
