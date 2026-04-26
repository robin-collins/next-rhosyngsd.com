import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Suppress Sass deprecation warnings from PayloadCMS UI
  sassOptions: {
    silenceDeprecations: ["legacy-js-api", "import"],
  },
  images: {
    qualities: [25, 50, 75, 85, 90],
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "rhosyngsd.com",
      },
    ],
    // Allow next/image to serve local SVGs (e.g. animal-image-placeholder.svg)
    // with a strict CSP that prevents embedded scripts from executing.
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    optimizePackageImports: ["zod", "zustand", "lucide-react"],
    // Limit build concurrency to prevent PostgreSQL connection exhaustion
    workerThreads: false,
    cpus: 4,
  },
  poweredByHeader: false,
};

export default withPayload(nextConfig);
