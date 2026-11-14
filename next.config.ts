import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Images are pre-sized in public/media, so Vercel's per-image optimisation quota isn't used.
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
