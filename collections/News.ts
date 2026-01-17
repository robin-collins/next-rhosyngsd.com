import type { CollectionConfig } from "payload";
import { slugify } from "../lib/slugify.ts";

export const News: CollectionConfig = {
  slug: "news",
  admin: {
    useAsTitle: "title",
    description: "News announcements and historical archives since 2002",
    defaultColumns: ["title", "author", "publishedAt", "status"],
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
      name: "excerpt",
      type: "textarea",
      admin: {
        description: "Brief summary for news listing",
      },
    },
    {
      name: "content",
      type: "richText",
      required: true,
    },
    {
      name: "featuredImage",
      type: "upload",
      relationTo: "media",
    },
    {
      name: "author",
      type: "relationship",
      relationTo: "users",
      required: true,
      admin: {
        description: "News author",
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
              "Override the default meta title (defaults to news title)",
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
      name: "publishedAt",
      type: "date",
      required: true,
      admin: {
        date: {
          pickerAppearance: "dayAndTime",
        },
      },
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "draft",
      options: [
        { label: "Draft", value: "draft" },
        { label: "Published", value: "published" },
      ],
    },
  ],
  versions: {
    drafts: true,
  },
};
