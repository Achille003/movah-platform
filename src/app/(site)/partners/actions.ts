"use server";
// Formulaire public « 掲載申し込み » : crée le constructeur et ses modèles avec le statut PENDING.
// Rien n'apparaît sur le site avant la validation dans le tableau de bord admin.
import { prisma } from "@/lib/prisma";
import { checkFile, filesOf, uploadFile } from "@/lib/storage";
import { uniqueSlug } from "@/lib/slug";
import { notifyAdmin } from "@/lib/mail";
import { categories, usages } from "@/data/catalog";

export type PartnerState = { ok?: boolean; error?: "required" | "file" | "tooBig" | "generic"; file?: string } | null;

const MAX_MODELS = 10;
const MAX_PHOTOS = 6;
const MAX_TOTAL = 25 * 1024 * 1024;

const text = (f: FormData, k: string, max = 2000) => {
  const v = f.get(k);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
};
const opt = (f: FormData, k: string, max = 2000) => text(f, k, max) || null;
const int = (f: FormData, k: string) => {
  const n = Number(text(f, k, 20).replace(/[,，\s]/g, ""));
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
};
const float = (f: FormData, k: string) => {
  const n = Number(text(f, k, 20).replace(/[,，\s]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
};
const lines = (s: string) =>
  s
    .split(/[\n、,，]/)
    .map((x) => x.trim())
    .filter(Boolean)
    .slice(0, 20);
const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const url = (s: string) => (s && !/^https?:\/\//.test(s) ? `https://${s}` : s) || null;

export async function submitListing(_prev: PartnerState, form: FormData): Promise<PartnerState> {
  // Champ piège invisible : rempli uniquement par les robots.
  if (text(form, "company_website_confirm")) return { ok: true };

  const name = text(form, "companyName", 120);
  const contactName = text(form, "contactName", 100);
  const contactEmail = text(form, "contactEmail", 200);
  const modelKeys = text(form, "modelKeys", 200).split(",").filter(Boolean).slice(0, MAX_MODELS);
  if (!name || !contactName || !isEmail(contactEmail) || form.get("consentPublish") !== "on" || form.get("consentLeads") !== "on")
    return { error: "required" };
  if (modelKeys.some((k) => !text(form, `m${k}_name`))) return { error: "required" };

  // Vérification de tous les fichiers avant tout envoi.
  const logo = filesOf(form, "logo").slice(0, 1);
  const perModel = modelKeys.map((k) => ({
    photos: filesOf(form, `m${k}_photos`).slice(0, MAX_PHOTOS),
    plan: filesOf(form, `m${k}_plan`).slice(0, 1),
  }));
  const all = [...logo, ...perModel.flatMap((m) => [...m.photos, ...m.plan])];
  for (const f of all) {
    const pdfOk = perModel.some((m) => m.plan.includes(f));
    if (checkFile(f, pdfOk)) return { error: "file", file: f.name };
  }
  if (all.reduce((s, f) => s + f.size, 0) > MAX_TOTAL) return { error: "tooBig" };

  try {
    const slug = await uniqueSlug(text(form, "companyNameEn", 120), "maker", async (s) => !!(await prisma.manufacturer.findUnique({ where: { slug: s } })));
    const folder = `makers/${slug}`;
    const logoUrl = logo[0] ? await uploadFile(logo[0], folder) : null;

    const maker = await prisma.manufacturer.create({
      data: {
        slug,
        status: "PENDING",
        source: "FORM",
        name,
        tagline: text(form, "tagline", 120),
        description: text(form, "description", 4000),
        logoUrl,
        address: opt(form, "address", 300),
        phone: opt(form, "phone", 50),
        email: isEmail(text(form, "email", 200)) ? text(form, "email", 200) : null,
        websiteUrl: url(text(form, "website", 300)),
        specialties: lines(text(form, "specialties")),
        strengths: text(form, "strengths").split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 10),
        serviceAreas: opt(form, "serviceAreas", 500),
        warranty: opt(form, "warranty", 500),
        afterSales: opt(form, "afterSales", 500),
        leadTime: opt(form, "leadTime", 200),
        references: opt(form, "references", 2000),
        contactName,
        contactEmail,
        contactPhone: opt(form, "contactPhone", 50),
      },
    });

    for (const [i, k] of modelKeys.entries()) {
      const p = (field: string) => `m${k}_${field}`;
      const modelName = text(form, p("name"), 120);
      const productSlug = await uniqueSlug(`${slug}-${i + 1}`, slug, async (s) => !!(await prisma.product.findUnique({ where: { slug: s } })));
      const images: string[] = [];
      for (const photo of perModel[i].photos) images.push(await uploadFile(photo, `${folder}/${productSlug}`));
      const floorPlanUrl = perModel[i].plan[0] ? await uploadFile(perModel[i].plan[0], `${folder}/${productSlug}`) : null;
      const category = text(form, p("category"), 20);
      await prisma.product.create({
        data: {
          slug: productSlug,
          status: "PENDING",
          manufacturerId: maker.id,
          name: modelName,
          category: categories.some((c) => c.id === category) ? category : "trailer",
          usages: form.getAll(p("usages")).filter((u): u is string => typeof u === "string" && usages.some((x) => x.id === u)),
          priceYen: int(form, p("price")),
          priceNote: text(form, p("priceNote"), 200),
          lengthCm: int(form, p("length")),
          widthCm: int(form, p("width")),
          heightCm: int(form, p("height")),
          areaM2: float(form, p("area")),
          weightKg: int(form, p("weight")),
          chassis: opt(form, p("chassis"), 500),
          materials: opt(form, p("materials"), 500),
          insulation: opt(form, p("insulation"), 500),
          layout: opt(form, p("layout"), 500),
          capacity: opt(form, p("capacity"), 100),
          customization: opt(form, p("customization"), 1000),
          warranty: opt(form, p("warranty"), 500),
          delivery: opt(form, p("delivery"), 1000),
          license: opt(form, p("license"), 500),
          registration: opt(form, p("registration"), 500),
          utilities: opt(form, p("utilities"), 1000),
          installation: opt(form, p("installation"), 1000),
          features: text(form, p("features")).split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 15),
          images,
          floorPlanUrl,
          sortOrder: i,
        },
      });
    }

    await notifyAdmin(
      `新しい掲載申し込み：${name}`,
      `${name}（${contactName} / ${contactEmail}）から掲載申し込みが届きました。モデル数：${modelKeys.length}\n\n管理画面で確認してください：/admin/makers/${maker.id}`,
    );
    return { ok: true };
  } catch (e) {
    console.error("[partners] erreur", e);
    return { error: "generic" };
  }
}
