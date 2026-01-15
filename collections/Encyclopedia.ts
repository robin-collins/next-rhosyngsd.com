import type { CollectionConfig } from "payload";

export const Encyclopedia: CollectionConfig = {
  slug: "encyclopedia",
  admin: {
    useAsTitle: "term",
    description: "Glossary of German terminology and canine anatomy",
    defaultColumns: ["term", "category", "active"],
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => !!user,
    update: ({ req: { user } }) => !!user,
    delete: ({ req: { user } }) => user?.role === "admin",
  },
  fields: [
    {
      name: "term",
      type: "text",
      required: true,
      unique: true,
    },
    {
      name: "definition",
      type: "richText",
      required: true,
    },
    {
      name: "category",
      type: "select",
      required: true,
      options: [
        { label: "German Terminology", value: "german" },
        { label: "Canine Anatomy", value: "anatomy" },
        { label: "Breeding Terms", value: "breeding" },
        { label: "Show & Titles", value: "show" },
        { label: "General", value: "general" },
      ],
    },
    {
      name: "pronunciation",
      type: "text",
      admin: {
        description: "Phonetic pronunciation guide (optional)",
      },
    },
    {
      name: "relatedTerms",
      type: "relationship",
      relationTo: "encyclopedia",
      hasMany: true,
      admin: {
        description: "Link to related glossary entries",
      },
    },
    {
      name: "active",
      type: "checkbox",
      defaultValue: true,
    },
  ],
};
