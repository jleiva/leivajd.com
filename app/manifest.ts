import type { MetadataRoute } from "next"
import { site } from "@/lib/site"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.title,
    short_name: "leivajd",
    description: site.description,
    start_url: "/",
    display: "minimal-ui",
    background_color: "#ffffff",
    theme_color: site.themeColor,
    // The only source icon is 48×48 (app/icon.png). Gatsby upscaled it to
    // 512×512; a larger source image would be needed for real install icons.
    icons: [{ src: "/icon.png", sizes: "48x48", type: "image/png" }],
  }
}
