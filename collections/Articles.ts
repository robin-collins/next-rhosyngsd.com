import type { CollectionConfig } from "payload";
import { slugify } from "../lib/slugify.ts";

export const Articles: CollectionConfig = {
  slug: "articles",
  admin: {
    useAsTitle: "title",
    description: "Educational breed articles (health, dentition, standards)",
    defaultColumns: ["title", "category", "author", "publishedAt", "status"],
  },
  access: {
    read: ({ req: { user } }) => {
      // Public can only read published articles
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
      name: "category",
      type: "select",
      required: true,
      options: [
        { label: "Health Conditions", value: "health" },
        { label: "Breed Standards", value: "standards" },
        { label: "Dentition", value: "dentition" },
        { label: "General Information", value: "general" },
      ],
    },
    {
      name: "excerpt",
      type: "textarea",
      admin: {
        description: "Short summary for listings and SEO",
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
        description: "Article author",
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
              "Override the default meta title (defaults to article title)",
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
      name: "status",
      type: "select",
      required: true,
      defaultValue: "draft",
      options: [
        { label: "Draft", value: "draft" },
        { label: "Published", value: "published" },
      ],
    },
    {
      name: "publishedAt",
      type: "date",
      admin: {
        date: {
          pickerAppearance: "dayAndTime",
        },
      },
    },
  ],
  versions: {
    drafts: true,
  },
};
