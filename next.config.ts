import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Vercel bepul limiti (5000/oy) tugamasligi uchun
  images: { unoptimized: true },
  cacheComponents: true,
  partialPrefetching: true,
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
