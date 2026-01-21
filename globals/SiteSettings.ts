import type { GlobalConfig } from "payload";

export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  admin: {
    group: "Settings",
    description: "Site-wide configuration for contact info, pricing, and more",
  },
  access: {
    read: () => true,
    update: ({ req: { user } }) => user?.role === "admin",
  },
  fields: [
    // Contact Information
    {
      name: "contact",
      type: "group",
      label: "Contact Information",
      fields: [
        {
          name: "phone",
          type: "text",
          label: "Phone Number",
          required: true,
          defaultValue: "0419 212 749",
          admin: {
            description: "Primary contact phone number",
          },
        },
        {
          name: "email",
          type: "email",
          label: "Email Address",
          required: true,
          defaultValue: "stephen@rhosyngsd.com",
        },
        {
          name: "address",
          type: "text",
          label: "Address",
          required: true,
          defaultValue: "Willunga, South Australia 5172",
        },
        {
          name: "note",
          type: "textarea",
          label: "Contact Note",
          defaultValue: "No text messages please. Phone calls preferred.",
          admin: {
            description: "Additional note displayed with contact info",
          },
        },
      ],
    },
    // Business Information
    {
      name: "business",
      type: "group",
      label: "Business Information",
      fields: [
        {
          name: "puppyPriceRange",
          type: "text",
          label: "Puppy Price Range",
          defaultValue: "$3,000 - $3,500",
          admin: {
            description: "Displayed price range for puppies",
          },
        },
        {
          name: "foundedYear",
          type: "number",
          label: "Founded Year",
          required: true,
          defaultValue: 1973,
          admin: {
            description: "Year the kennel was founded",
          },
        },
        {
          name: "totalYearsExcellence",
          type: "number",
          label: "Years of Excellence",
          required: true,
          defaultValue: 50,
          admin: {
            description:
              "Number displayed in '50+ Years' badge (update annually)",
          },
        },
        {
          name: "founderNames",
          type: "text",
          label: "Founder Names",
          defaultValue: "Stephen & Christine Collins",
        },
      ],
    },
    // SEO & Meta
    {
      name: "seo",
      type: "group",
      label: "SEO & Meta",
      fields: [
        {
          name: "metaDescription",
          type: "textarea",
          label: "Default Meta Description",
          maxLength: 160,
          defaultValue:
            "Rhosyn German Shepherds - Over 50 years of breeding excellence in South Australia. Health-tested, family-focused German Shepherd puppies.",
          admin: {
            description:
              "Default meta description for pages without custom SEO",
          },
        },
        {
          name: "metaKeywords",
          type: "text",
          label: "Meta Keywords",
          defaultValue:
            "German Shepherd, puppies, South Australia, breeder, Rhosyn",
          admin: {
            description: "Comma-separated keywords (optional)",
          },
        },
      ],
    },
    // Social Links
    {
      name: "socialLinks",
      type: "array",
      label: "Social Media Links",
      admin: {
        description: "Social media profiles displayed in footer",
      },
      fields: [
        {
          name: "platform",
          type: "select",
          required: true,
          options: [
            { label: "Facebook", value: "facebook" },
            { label: "Instagram", value: "instagram" },
            { label: "YouTube", value: "youtube" },
            { label: "Twitter/X", value: "twitter" },
            { label: "LinkedIn", value: "linkedin" },
            { label: "TikTok", value: "tiktok" },
          ],
        },
        {
          name: "url",
          type: "text",
          required: true,
          admin: {
            description: "Full URL to profile",
          },
        },
      ],
    },
  ],
};
