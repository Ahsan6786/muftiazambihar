import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Mufti Muhammad Sanaullah Khan Sanaul Quadri — Official Archive",
    short_name: "Mufti-Azam-e-Bihar",
    description:
      "Official digital archive, fatwa collection, publications, and lectures of Mufti Muhammad Sanaullah Khan Sanaul Quadri.",
    start_url: "/en",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait-primary",
    background_color: "#0F2F22",
    theme_color: "#0F2F22",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

