import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Safaro — Discover Central Asia",
    short_name: "Safaro",
    description: "Travel planner for Uzbekistan",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f7fb",
    theme_color: "#002a50",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
