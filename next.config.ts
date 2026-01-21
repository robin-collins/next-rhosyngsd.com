import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Suppress Sass deprecation warnings from PayloadCMS UI
  sassOptions: {
    silenceDeprecations: ["legacy-js-api", "import"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90, 100],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    optimizePackageImports: ["zod", "zustand", "lucide-react"],
    // Reduce build concurrency to prevent PostgreSQL connection exhaustion
    workerThreads: false,
    cpus: 1,
  },
  poweredByHeader: false,
};

export default withPayload(nextConfig);
