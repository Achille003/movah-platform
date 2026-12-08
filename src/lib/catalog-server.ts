import "server-only";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import * as fallback from "@/data/catalog";
import type { CategoryId, Manufacturer, Product, UsageId } from "@/data/catalog";

export type Catalog = { manufacturers: Manufacturer[]; products: Product[] };

/** Tag de cache : l'admin l'invalide à chaque publication / modification. */
export const CATALOG_TAG = "catalog";

async function load(): Promise<Catalog> {
  const makers = await prisma.manufacturer.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ sponsored: "desc" }, { createdAt: "asc" }],
    include: { products: { where: { status: "PUBLISHED" }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] } },
  });

  const manufacturers: Manufacturer[] = makers.map((m) => ({
    id: m.slug,
    name: m.name,
    tagline: m.tagline,
    description: m.description,
    address: m.address,
    phone: m.phone,
    website: m.websiteUrl,
    specialties: m.specialties,
    strengths: m.strengths,
    serviceAreas: m.serviceAreas,
    warranty: m.warranty,
    afterSales: m.afterSales,
    leadTime: m.leadTime,
    references: m.references,
    sponsored: m.sponsored,
    color: m.color,
    logoUrl: m.logoUrl,
    email: m.email,
  }));

  const products: Product[] = makers.flatMap((m) =>
    m.products.map((p) => ({
      id: p.slug,
      name: p.name,
      manufacturerId: m.slug,
      category: p.category as CategoryId,
      usages: p.usages as UsageId[],
      priceJpy: p.priceYen,
      priceNote: p.priceNote,
      lengthCm: p.lengthCm,
      widthCm: p.widthCm,
      heightCm: p.heightCm,
      areaM2: p.areaM2,
      weightKg: p.weightKg,
      chassis: p.chassis,
      materials: p.materials,
      insulation: p.insulation,
      layout: p.layout,
      capacity: p.capacity,
      customization: p.customization,
      warranty: p.warranty,
      delivery: p.delivery,
      license: p.license,
      features: p.features,
      popular: p.popular,
      isNew: p.isNew,
      sponsored: p.sponsored,
      sourceUrl: p.sourceUrl,
      images: p.images,
      floorPlanUrl: p.floorPlanUrl,
      registration: p.registration,
      utilities: p.utilities,
      installation: p.installation,
    })),
  );
  return { manufacturers, products };
}

/**
 * Catalogue publié, lu dans la base et mis en cache (invalidé par l'admin via le tag `catalog`).
 * Si la base est injoignable, on affiche le catalogue de démarrage plutôt qu'une page d'erreur.
 */
export const getCatalog = unstable_cache(
  async (): Promise<Catalog> => {
    try {
      return await load();
    } catch (e) {
      console.error("[catalog] base injoignable, catalogue de secours utilisé :", e);
      return { manufacturers: fallback.manufacturers, products: fallback.products };
    }
  },
  ["catalog-v1"],
  { tags: [CATALOG_TAG], revalidate: 3600 },
);

export async function getPublishedProduct(slug: string) {
  return (await getCatalog()).products.find((p) => p.id === slug);
}

export async function getPublishedMaker(slug: string) {
  return (await getCatalog()).manufacturers.find((m) => m.id === slug);
}
