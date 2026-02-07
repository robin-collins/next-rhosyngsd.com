import type { CollectionConfig } from "payload";

export const HeritageTimeline: CollectionConfig = {
  slug: "heritage-timeline",
  admin: {
    useAsTitle: "title",
    group: "Site Content",
    description: "Timeline items for the Heritage section",
    defaultColumns: ["year", "title", "sortOrder"],
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => user?.role === "admin",
    update: ({ req: { user } }) => user?.role === "admin",
    delete: ({ req: { user } }) => user?.role === "admin",
  },
  fields: [
    {
      name: "year",
      type: "text",
      required: true,
      admin: {
        description: "Year or period (e.g., '1973', '1980s-90s', 'Today')",
      },
    },
    {
      name: "title",
      type: "text",
      required: true,
      admin: {
        description: "Short title (e.g., 'Rhosyn is founded in Willunga, SA')",
      },
    },
    {
      name: "description",
      type: "textarea",
      admin: {
        description:
          "Extended description (HTML allowed: <strong>, <em> tags)",
      },
    },
    {
      name: "sortOrder",
      type: "number",
      required: true,
      defaultValue: 0,
      admin: {
        description: "Order in timeline (lower numbers appear first)",
      },
    },
  ],
  defaultSort: "sortOrder",
};
