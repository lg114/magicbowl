import type { MetadataRoute } from "next";
import { siteConfig } from "../lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: siteConfig.name,
    description: siteConfig.description,
    start_url: "/",
    scope: "/",
    display: "browser",
    background_color: "#0c0b0a",
    theme_color: "#0c0b0a",
    icons: [
      {
        src: "/icon.png",
        sizes: "300x300",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
