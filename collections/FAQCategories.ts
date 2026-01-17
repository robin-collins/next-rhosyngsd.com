import type { CollectionConfig } from "payload";
import { slugify } from "../lib/slugify.ts";

export const FAQCategories: CollectionConfig = {
  slug: "faq-categories",
  admin: {
    useAsTitle: "name",
    description: "FAQ category management",
    defaultColumns: ["name", "order", "active"],
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => !!user,
    update: ({ req: { user } }) => !!user,
    delete: ({ req: { user } }) => user?.role === "admin",
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      admin: {
        description: "URL-friendly version of name (auto-generated if empty)",
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) => {
            if (!value && data?.name) {
              return slugify(data.name);
            }
            return value;
          },
        ],
      },
    },
    {
      name: "description",
      type: "textarea",
    },
    {
      name: "order",
      type: "number",
      required: true,
      defaultValue: 0,
    },
    {
      name: "active",
      type: "checkbox",
      defaultValue: true,
    },
  ],
};
