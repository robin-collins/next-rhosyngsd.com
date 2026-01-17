import type { CollectionConfig } from "payload";
import { slugify } from "../lib/slugify.ts";

export const LegalPages: CollectionConfig = {
  slug: "legal-pages",
  admin: {
    useAsTitle: "title",
    description:
      "Legal documents (Terms of Use, Privacy Policy, Cookie Policy)",
    defaultColumns: ["title", "type", "effectiveDate", "updatedAt"],
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => user?.role === "admin",
    update: ({ req: { user } }) => user?.role === "admin",
    delete: ({ req: { user } }) => user?.role === "admin",
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      admin: {
        description: "URL-friendly version of title (auto-generated if empty)",
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) => {
            if (!value && data?.title) {
              return slugify(data.title);
            }
            return value;
          },
        ],
      },
    },
    {
      name: "type",
      type: "select",
      required: true,
      options: [
        { label: "Terms of Use", value: "terms" },
        { label: "Privacy Policy", value: "privacy" },
        { label: "Cookie Policy", value: "cookies" },
        { label: "Other", value: "other" },
      ],
    },
    {
      name: "content",
      type: "richText",
      required: true,
    },
    // SEO Fields
    {
      name: "seo",
      type: "group",
      label: "SEO",
      fields: [
        {
          name: "title",
          type: "text",
          label: "Meta Title",
          admin: {
            description:
              "Override the default meta title (defaults to page title)",
          },
        },
        {
          name: "description",
          type: "textarea",
          label: "Meta Description",
          maxLength: 160,
          admin: {
            description:
              "Brief description for search engines (max 160 characters)",
          },
        },
      ],
    },
    {
      name: "effectiveDate",
      type: "date",
      required: true,
      admin: {
        description: "Date when this version becomes effective",
      },
    },
  ],
  versions: {
    drafts: true,
    maxPerDoc: 50,
  },
};
