import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "MOVAH｜モバイルハウス比較",
    short_name: "MOVAH",
    description: "トレーラーハウス・モバイルハウスを探して、比べて、選べる比較プラットフォーム",
    lang: "ja",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FFFFFF",
    theme_color: "#270000",
    categories: ["lifestyle", "shopping"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "モバイルハウスを探す", url: "/products" },
      { name: "比較する", url: "/compare" },
      { name: "費用シミュレーター", url: "/simulator" },
    ],
  };
}
