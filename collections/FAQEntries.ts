import type { CollectionConfig } from "payload";

export const FAQEntries: CollectionConfig = {
  slug: "faq-entries",
  admin: {
    useAsTitle: "question",
    description: "FAQ question and answer entries",
    defaultColumns: ["question", "category", "order", "active"],
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => !!user,
    update: ({ req: { user } }) => !!user,
    delete: ({ req: { user } }) => user?.role === "admin",
  },
  fields: [
    {
      name: "question",
      type: "text",
      required: true,
    },
    {
      name: "answer",
      type: "richText",
      required: true,
    },
    {
      name: "category",
      type: "relationship",
      relationTo: "faq-categories",
      required: true,
    },
    {
      name: "order",
      type: "number",
      required: true,
      defaultValue: 0,
      admin: {
        description: "Display order within category",
      },
    },
    {
      name: "active",
      type: "checkbox",
      defaultValue: true,
    },
  ],
};
