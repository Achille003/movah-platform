"use client";
// Catalogue publié (lu dans la base côté serveur) mis à disposition des composants client.
// Il est inclus dans chaque page : la consultation hors ligne fonctionne donc toujours.
import { createContext, useContext, useMemo } from "react";
import type { Manufacturer, Product } from "@/data/catalog";

type CatalogData = { manufacturers: Manufacturer[]; products: Product[] };

const Ctx = createContext<CatalogData>({ manufacturers: [], products: [] });

export function CatalogProvider({ value, children }: { value: CatalogData; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCatalog() {
  const { manufacturers, products } = useContext(Ctx);
  return useMemo(
    () => ({
      manufacturers,
      products,
      getManufacturer: (id: string) => manufacturers.find((m) => m.id === id),
      getProduct: (id: string) => products.find((p) => p.id === id),
      productsOf: (makerId: string) => products.filter((p) => p.manufacturerId === makerId),
    }),
    [manufacturers, products],
  );
}
