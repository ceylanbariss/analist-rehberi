import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Analist Rehberi",
    short_name: "Analist Rehberi",
    description: "İş analistinin bir gününü yaşatan simülasyon.",
    start_url: "/",
    display: "standalone",
    theme_color: "#2E5D4B",
    background_color: "#F3F7F6",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
