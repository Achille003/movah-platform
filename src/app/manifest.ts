import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MOVAH",
    short_name: "MOVAH",
    description: "モバイルハウス比較プラットフォーム",
    lang: "ja",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#270000",
    icons: [{ src: "/favicon.ico", sizes: "any", type: "image/x-icon" }],
  };
}