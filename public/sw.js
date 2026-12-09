/* MOVAH service worker — consultation hors ligne.
 * - Pages : réseau d'abord (contenu à jour), copie en cache, repli sur le cache puis /offline.
 * - Fichiers statiques Next (/_next/static, polices, icônes) : cache d'abord (noms hachés = immuables).
 * - /api/* et requêtes RSC : jamais mis en cache.
 * La version vient de l'URL d'enregistrement (/sw.js?v=<build>) : chaque déploiement
 * installe un nouveau SW et purge les anciens caches. */
const VERSION = new URL(self.location.href).searchParams.get("v") || "dev";
const PAGES = `movah-pages-${VERSION}`;
const ASSETS = `movah-assets-${VERSION}`;
const OFFLINE_URL = "/offline";
const CORE = ["/", OFFLINE_URL, "/logo.png", "/logo-white.png", "/icons/icon-192.png"];

const isAsset = (url) =>
  url.pathname.startsWith("/_next/static/") ||
  url.pathname.startsWith("/icons/") ||
  /^\/(logo(-white)?\.png|icon\.png|apple-icon\.png|manifest\.webmanifest)$/.test(url.pathname);

const isRSC = (req) => req.headers.get("RSC") === "1" || new URL(req.url).searchParams.has("_rsc");

async function cachePage(url) {
  const pages = await caches.open(PAGES);
  if (await pages.match(url)) return;
  const res = await fetch(url, { credentials: "same-origin" });
  if (!res.ok || !(res.headers.get("content-type") || "").includes("text/html")) return;
  await pages.put(url, res.clone());
  // Met aussi en cache le JS/CSS/polices référencés par la page.
  const html = await res.text();
  const assets = [...new Set(html.match(/\/_next\/static\/[^"'\s)\\]+/g) || [])];
  const store = await caches.open(ASSETS);
  await Promise.all(
    assets.map(async (a) => {
      if (await store.match(a)) return;
      try {
        const r = await fetch(a);
        if (r.ok) await store.put(a, r);
      } catch {}
    }),
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const store = await caches.open(ASSETS);
      await Promise.all(CORE.filter((u) => u.includes(".")).map((u) => store.add(u).catch(() => {})));
      await Promise.all(CORE.filter((u) => !u.includes(".")).map((u) => cachePage(u).catch(() => {})));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith("movah-") && !k.endsWith(VERSION)).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

// La page envoie la liste des URLs à pré-charger (catalogue, fiches fabricants…).
self.addEventListener("message", (event) => {
  if (event.data?.type !== "precache" || !Array.isArray(event.data.urls)) return;
  event.waitUntil(
    (async () => {
      for (const u of event.data.urls) {
        try {
          await cachePage(u);
        } catch {}
      }
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin") || isRSC(req)) return;

  if (isAsset(url)) {
    event.respondWith(
      (async () => {
        const store = await caches.open(ASSETS);
        const hit = await store.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) store.put(req, res.clone());
        return res;
      })(),
    );
    return;
  }

  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        const pages = await caches.open(PAGES);
        try {
          const res = await fetch(req);
          if (res.ok && (res.headers.get("content-type") || "").includes("text/html")) {
            pages.put(url.pathname, res.clone());
          }
          return res;
        } catch {
          return (
            (await pages.match(url.pathname)) ||
            (await pages.match(req, { ignoreSearch: true })) ||
            (await pages.match(OFFLINE_URL)) ||
            new Response("オフラインです", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } })
          );
        }
      })(),
    );
  }
});
