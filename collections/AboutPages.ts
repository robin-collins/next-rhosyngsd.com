import type { CollectionConfig } from "payload";
import { slugify } from "../lib/slugify.ts";

export const AboutPages: CollectionConfig = {
  slug: "about-pages",
  admin: {
    useAsTitle: "title",
    description: "About Rhosyn section (history, philosophy, milestones)",
    defaultColumns: ["title", "author", "order", "status"],
  },
  access: {
    read: ({ req: { user } }) => {
      if (!user) {
        return {
          status: {
            equals: "published",
          },
        };
      }
      return true;
    },
    create: ({ req: { user } }) => !!user,
    update: ({ req: { user } }) => !!user,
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
      name: "content",
      type: "richText",
      required: true,
    },
    {
      name: "author",
      type: "relationship",
      relationTo: "users",
      required: true,
      admin: {
        description: "Page author",
      },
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
      name: "order",
      type: "number",
      required: true,
      defaultValue: 0,
      admin: {
        description: "Display order in About section",
      },
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "published",
      options: [
        { label: "Draft", value: "draft" },
        { label: "Published", value: "published" },
      ],
    },
  ],
};
