// Remplit la base avec le catalogue de src/data/catalog.ts.
// Usage : npm run seed   (idempotent : relancer met à jour sans dupliquer)
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { categories, manufacturers, products } from "../src/data/catalog";
import ja from "../src/i18n/messages/ja";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL ?? process.env.DATABASE_URL }),
});

async function main() {
  const catIds: Record<string, string> = {};
  for (const c of categories) {
    const row = await prisma.category.upsert({
      where: { slug: c.id },
      update: { name: ja.categories[c.id] },
      create: { slug: c.id, name: ja.categories[c.id] },
    });
    catIds[c.id] = row.id;
  }

  for (const m of manufacturers) {
    const data = {
      name: m.name,
      description: m.description,
      address: m.address,
      phone: m.phone,
      websiteUrl: m.website,
      specialties: m.specialties.join("、"),
      strengths: m.strengths.join("、"),
      serviceAreas: m.serviceAreas,
      warranty: m.warranty,
      afterSales: m.afterSales,
      leadTime: m.leadTime,
      sponsored: m.sponsored,
    };
    await prisma.manufacturer.upsert({ where: { id: m.id }, update: data, create: { id: m.id, ...data } });
  }

  for (const p of products) {
    const data = {
      name: p.name,
      manufacturerId: p.manufacturerId,
      categoryId: catIds[p.category],
      priceYen: p.priceJpy,
      lengthMm: p.lengthCm == null ? null : p.lengthCm * 10,
      widthMm: p.widthCm == null ? null : p.widthCm * 10,
      heightMm: p.heightCm == null ? null : p.heightCm * 10,
      surfaceM2: p.areaM2,
      weightKg: p.weightKg,
      chassisType: p.chassis,
      materials: p.materials,
      insulation: p.insulation,
      customization: p.customization,
      warranty: p.warranty,
      delivery: p.delivery,
      sponsored: p.sponsored,
      mediaUrls: [],
      specs: {
        priceNote: p.priceNote,
        layout: p.layout,
        capacity: p.capacity,
        license: p.license,
        usages: p.usages,
        features: p.features,
        sourceUrl: p.sourceUrl,
      },
    };
    await prisma.product.upsert({ where: { id: p.id }, update: data, create: { id: p.id, ...data } });
  }

  console.log(`✔ ${categories.length} catégories, ${manufacturers.length} fabricants, ${products.length} produits`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
