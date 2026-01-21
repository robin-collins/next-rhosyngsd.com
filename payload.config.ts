import { buildConfig } from "payload";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { nodemailerAdapter } from "@payloadcms/email-nodemailer";
import sharp from "sharp";

// Import collections
import { Users } from "./collections/Users.ts";
import { Media } from "./collections/Media.ts";
import { Articles } from "./collections/Articles.ts";
import { AboutPages } from "./collections/AboutPages.ts";
import { News } from "./collections/News.ts";
import { FAQCategories } from "./collections/FAQCategories.ts";
import { FAQEntries } from "./collections/FAQEntries.ts";
import { Encyclopedia } from "./collections/Encyclopedia.ts";
import { ForSale } from "./collections/ForSale.ts";
import { LegalPages } from "./collections/LegalPages.ts";
import { Dogs } from "./collections/Dogs.ts";
import { DogPhotos } from "./collections/DogPhotos.ts";
import { HeritageTimeline } from "./collections/HeritageTimeline.ts";
import { AchievementStats } from "./collections/AchievementStats.ts";
import { Testimonials } from "./collections/Testimonials.ts";

// Import globals
import { SiteSettings } from "./globals/SiteSettings.ts";

export default buildConfig({
  // Admin panel configuration
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: "- Rhosyn German Shepherds",
      icons: [{ url: "/favicon.ico" }],
      openGraph: {
        images: [{ url: "/og-image.jpg" }],
      },
    },
  },

  // Collections
  collections: [
    Users,
    Media,
    Articles,
    AboutPages,
    News,
    FAQCategories,
    FAQEntries,
    Encyclopedia,
    ForSale,
    LegalPages,
    Dogs,
    DogPhotos,
    HeritageTimeline,
    AchievementStats,
    Testimonials,
  ],

  // Globals
  globals: [SiteSettings],

  // Sharp
  sharp,

  // Editor configuration
  editor: lexicalEditor({}),

  // Database adapter
  // Use separate 'payload' schema to avoid conflicts with the 'dogs' table in public schema
  // This prevents Drizzle from trying to manage/delete the dogs table during schema push
  db: postgresAdapter({
    pool: {
      max: 10,
      connectionString: process.env.DATABASE_URL,
    },
    schemaName: "payload",
  }),

  // Email adapter for auth emails (password reset, verification) and custom emails
  // Uses SMTP transport via nodemailer - configure via SMTP_* environment variables
  // In development without SMTP config, uses ethereal.email test service
  email: nodemailerAdapter({
    defaultFromAddress: process.env.SMTP_FROM || "noreply@rhosyngsd.com",
    defaultFromName: "Rhosyn German Shepherds",
    transportOptions: process.env.SMTP_HOST
      ? {
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT || "587", 10),
          secure: process.env.SMTP_PORT === "465",
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS || process.env.SMTP_PASSWORD,
          },
        }
      : undefined,
  }),

  // Secret for JWT tokens
  secret: process.env.PAYLOAD_SECRET || "",

  // TypeScript configuration
  typescript: {
    outputFile: "payload-types.ts",
  },

  // Server URL
  serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL || "http://localhost:3000",

  // CORS configuration
  cors: [
    process.env.PAYLOAD_PUBLIC_SERVER_URL || "http://localhost:3000",
  ].filter(Boolean),

  // CSRF protection
  csrf: [
    process.env.PAYLOAD_PUBLIC_SERVER_URL || "http://localhost:3000",
  ].filter(Boolean),
});
