// Remplit la base avec le catalogue de démarrage (src/data/catalog.ts).
// Usage : npm run seed   (idempotent : relancer met à jour sans dupliquer, par slug).
// Ne touche pas aux fiches envoyées par le formulaire ou créées dans l'admin.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { manufacturers, products } from "../src/data/catalog";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL ?? process.env.DATABASE_URL }),
});

async function main() {
  const ids: Record<string, string> = {};
  for (const m of manufacturers) {
    const data = {
      name: m.name,
      tagline: m.tagline,
      description: m.description,
      address: m.address,
      phone: m.phone,
      websiteUrl: m.website,
      specialties: m.specialties,
      strengths: m.strengths,
      serviceAreas: m.serviceAreas,
      warranty: m.warranty,
      afterSales: m.afterSales,
      leadTime: m.leadTime,
      references: m.references,
      sponsored: m.sponsored,
      color: m.color,
    };
    const row = await prisma.manufacturer.upsert({
      where: { slug: m.id },
      update: data,
      create: { slug: m.id, status: "PUBLISHED", source: "SEED", ...data },
    });
    ids[m.id] = row.id;
  }

  for (const [i, p] of products.entries()) {
    const data = {
      name: p.name,
      manufacturerId: ids[p.manufacturerId],
      category: p.category,
      usages: p.usages,
      priceYen: p.priceJpy,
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
      sourceUrl: p.sourceUrl,
      popular: p.popular,
      isNew: p.isNew,
      sponsored: p.sponsored,
      sortOrder: i,
    };
    await prisma.product.upsert({
      where: { slug: p.id },
      update: data,
      create: { slug: p.id, status: "PUBLISHED", ...data },
    });
  }

  // Les fiches de démarrage déjà présentes (avant l'étape 2) passent en « publié ».
  await prisma.manufacturer.updateMany({ where: { slug: { in: manufacturers.map((m) => m.id) }, status: "PENDING" }, data: { status: "PUBLISHED", source: "SEED" } });
  await prisma.product.updateMany({ where: { slug: { in: products.map((p) => p.id) }, status: "PENDING" }, data: { status: "PUBLISHED" } });

  console.log(`✔ ${manufacturers.length} fabricants, ${products.length} produits`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
