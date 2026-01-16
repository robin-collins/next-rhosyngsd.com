import { buildConfig } from "payload";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import sharp from "sharp";

// Import collections
import { Users } from "./collections/Users";
import { Media } from "./collections/Media";
import { Articles } from "./collections/Articles";
import { AboutPages } from "./collections/AboutPages";
import { News } from "./collections/News";
import { FAQCategories } from "./collections/FAQCategories";
import { FAQEntries } from "./collections/FAQEntries";
import { Encyclopedia } from "./collections/Encyclopedia";
import { ForSale } from "./collections/ForSale";
import { LegalPages } from "./collections/LegalPages";
import { DogPhotos } from "./collections/DogPhotos";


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
    DogPhotos,
  ],

  // Sharp
  sharp,

  // Editor configuration
  editor: lexicalEditor({}),

  // Database adapter
  // Use separate 'payload' schema to avoid conflicts with the 'dogs' table in public schema
  // This prevents Drizzle from trying to manage/delete the dogs table during schema push
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL,
    },
    schemaName: "payload",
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
