"use client";
import { useEffect } from "react";
import { navItems } from "@/data/nav";
import { useCatalog } from "./CatalogProvider";

export default function RegisterSW() {
  const { manufacturers, products } = useCatalog();
  useEffect(() => {
    // Pages pré-chargées pour la consultation hors ligne (catalogue publié).
    const OFFLINE_URLS = [
      ...navItems.map((n) => n.href),
      ...products.map((p) => `/products/${p.id}`),
      ...manufacturers.map((m) => `/manufacturers/${m.id}`),
    ];
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const register = async () => {
      try {
        const reg = await navigator.serviceWorker.register(`/sw.js?v=${process.env.NEXT_PUBLIC_BUILD_ID}`, { scope: "/" });
        await navigator.serviceWorker.ready;
        (reg.active ?? navigator.serviceWorker.controller)?.postMessage({ type: "precache", urls: OFFLINE_URLS });
      } catch (e) {
        console.warn("[MOVAH] service worker", e);
      }
    };
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, [manufacturers, products]);
  return null;
}
