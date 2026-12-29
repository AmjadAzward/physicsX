import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PhysicsX - Interactive Physics Laboratory",
    short_name: "PhysicsX",
    start_url: "/",
    background_color: "#080b12",
    theme_color: "#080b12",
    display: "standalone",
    icons: [
      { src: "/physicsx-192.png", sizes: "192x192", type: "image/png" },
      { src: "/physicsx-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
