import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Identifiant de build : versionne le service worker (purge du cache hors ligne à chaque déploiement).
  env: { NEXT_PUBLIC_BUILD_ID: Date.now().toString(36) },
  // Formulaires constructeur / admin : photos envoyées par Server Action (25 Mo de fichiers + marge).
  experimental: { serverActions: { bodySizeLimit: "30mb" } },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
        ],
      },
    ];
  },
};

export default nextConfig;
