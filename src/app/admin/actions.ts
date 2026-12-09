"use server";
// Actions du tableau de bord. CHAQUE action commence par requireAdmin() :
// la protection de la page ne suffit pas, une action peut être appelée directement.
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { revalidatePath, updateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { changePassword, login, logout, requireAdmin } from "@/lib/auth";
import { CATALOG_TAG } from "@/lib/catalog-server";
import { checkFile, filesOf, uploadFile } from "@/lib/storage";
import { slugify, uniqueSlug } from "@/lib/slug";
import { mailEnabled, sendMail } from "@/lib/mail";
import { categories, usages } from "@/data/catalog";
import type { ListingStatus } from "@/generated/prisma/client";
import { ADMIN_LANG_COOKIE, getT, isAdminLocale, type AdminDict } from "./i18n";

const STATUSES: ListingStatus[] = ["PENDING", "PUBLISHED", "HIDDEN", "REJECTED"];

/** Le site public relit la base : fiches publiées / modifiées visibles tout de suite. */
function refreshCatalog() {
  updateTag(CATALOG_TAG);
  revalidatePath("/", "layout");
}

const text = (f: FormData, k: string, max = 4000) => {
  const v = f.get(k);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
};
const opt = (f: FormData, k: string, max = 4000) => text(f, k, max) || null;
const int = (f: FormData, k: string) => {
  const s = text(f, k, 20).replace(/[,，\s¥円]/g, "");
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
};
const float = (f: FormData, k: string) => {
  const n = Number(text(f, k, 20).replace(/[,，\s]/g, ""));
  return text(f, k) && Number.isFinite(n) && n > 0 ? n : null;
};
const list = (s: string, sep: RegExp) =>
  s
    .split(sep)
    .map((x) => x.trim())
    .filter(Boolean);
const bool = (f: FormData, k: string) => f.get(k) === "on";
const url = (s: string) => (s && !/^https?:\/\//.test(s) ? `https://${s}` : s) || null;
const back = (path: string, msg: string, kind: "ok" | "error" = "ok") =>
  redirect(`${path}${path.includes("?") ? "&" : "?"}${kind}=${encodeURIComponent(msg)}`);

/** Message d'erreur traduit pour un fichier refusé (ou null s'il est accepté). */
const fileError = (t: AdminDict, f: File, pdf = false) => {
  const code = checkFile(f, pdf);
  return code === "type" ? t.msg.fileType(f.name, pdf) : code === "size" ? t.msg.fileSize(f.name) : null;
};

// ---------- Langue ----------

/** Choix de la langue du tableau de bord (japonais par défaut). Gardé un an. */
export async function setAdminLang(lang: string) {
  if (!isAdminLocale(lang)) return;
  (await cookies()).set(ADMIN_LANG_COOKIE, lang, { path: "/admin", maxAge: 365 * 24 * 3600, sameSite: "lax" });
}

// ---------- Connexion ----------

export async function loginAction(_prev: string | null, form: FormData) {
  const error = await login(text(form, "email", 200), text(form, "password", 200));
  if (error) return (await getT()).t.msg.invalidLogin;
  redirect("/admin");
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login");
}

export async function changePasswordAction(form: FormData) {
  const session = await requireAdmin();
  const { t } = await getT();
  if (text(form, "next") !== text(form, "confirm")) back("/admin/account", t.msg.pwMismatch, "error");
  const error = await changePassword(session, text(form, "current"), text(form, "next"));
  if (error) back("/admin/account", error.code === "supabase" ? t.msg.supabase(error.message) : error.code === "short" ? t.msg.pwShort : t.msg.pwWrong, "error");
  back("/admin/account", t.msg.pwChanged);
}

// ---------- Constructeurs ----------

export async function setMakerStatus(form: FormData) {
  await requireAdmin();
  const id = text(form, "id", 50);
  const status = text(form, "status", 20) as ListingStatus;
  if (!STATUSES.includes(status)) return;
  await prisma.manufacturer.update({ where: { id }, data: { status } });
  // Publier un constructeur publie aussi ses modèles encore en attente.
  if (status === "PUBLISHED" && bool(form, "withProducts")) {
    await prisma.product.updateMany({ where: { manufacturerId: id, status: "PENDING" }, data: { status: "PUBLISHED" } });
  }
  refreshCatalog();
  const { t } = await getT();
  back(`/admin/makers/${id}`, status === "PUBLISHED" ? t.msg.published : t.msg.statusUpdated);
}

export async function saveMaker(form: FormData) {
  await requireAdmin();
  const { t } = await getT();
  const id = text(form, "id", 50);
  const name = text(form, "name", 120);
  const path = id ? `/admin/makers/${id}` : "/admin/makers/new";
  if (!name) back(path, t.msg.nameRequired, "error");

  let slug = slugify(text(form, "slug", 60));
  const taken = async (s: string) => !!(await prisma.manufacturer.findFirst({ where: { slug: s, NOT: id ? { id } : undefined } }));
  if (!slug || (await taken(slug))) slug = await uniqueSlug(slug || name, "maker", taken);

  const logo = filesOf(form, "logo")[0];
  if (logo && fileError(t, logo)) back(path, fileError(t, logo)!, "error");
  const logoUrl = logo ? await uploadFile(logo, `makers/${slug}`) : bool(form, "removeLogo") ? null : undefined;

  const data = {
    slug,
    name,
    tagline: text(form, "tagline", 200),
    description: text(form, "description"),
    address: opt(form, "address", 300),
    phone: opt(form, "phone", 50),
    email: opt(form, "email", 200),
    websiteUrl: url(text(form, "websiteUrl", 300)),
    specialties: list(text(form, "specialties"), /[\n、,]/),
    strengths: list(text(form, "strengths"), /\n/),
    serviceAreas: opt(form, "serviceAreas", 500),
    warranty: opt(form, "warranty", 500),
    afterSales: opt(form, "afterSales", 500),
    leadTime: opt(form, "leadTime", 200),
    references: opt(form, "references", 2000),
    sponsored: bool(form, "sponsored"),
    color: /^#[0-9a-f]{6}$/i.test(text(form, "color", 7)) ? text(form, "color", 7) : "#270000",
    contactName: opt(form, "contactName", 100),
    contactEmail: opt(form, "contactEmail", 200),
    contactPhone: opt(form, "contactPhone", 50),
    cpcYen: int(form, "cpcYen") ?? 0,
    leadPriceYen: int(form, "leadPriceYen") ?? 0,
    adminNotes: opt(form, "adminNotes"),
    ...(logoUrl !== undefined ? { logoUrl } : {}),
  };
  const saved = id
    ? await prisma.manufacturer.update({ where: { id }, data })
    : await prisma.manufacturer.create({ data: { ...data, status: "PENDING", source: "ADMIN" } });
  refreshCatalog();
  back(`/admin/makers/${saved.id}`, t.msg.saved);
}

export async function deleteMaker(form: FormData) {
  await requireAdmin();
  await prisma.manufacturer.delete({ where: { id: text(form, "id", 50) } });
  refreshCatalog();
  back("/admin/makers", (await getT()).t.msg.makerDeleted);
}

// ---------- Modèles ----------

export async function setProductStatus(form: FormData) {
  await requireAdmin();
  const id = text(form, "id", 50);
  const status = text(form, "status", 20) as ListingStatus;
  if (!STATUSES.includes(status)) return;
  const p = await prisma.product.update({ where: { id }, data: { status } });
  refreshCatalog();
  back(text(form, "back", 200) || `/admin/products/${p.id}`, (await getT()).t.msg.productStatusUpdated);
}

export async function saveProduct(form: FormData) {
  await requireAdmin();
  const { t } = await getT();
  const id = text(form, "id", 50);
  const manufacturerId = text(form, "manufacturerId", 50);
  const name = text(form, "name", 120);
  const path = id ? `/admin/products/${id}` : `/admin/products/new?maker=${manufacturerId}`;
  if (!name || !manufacturerId) back(path, t.msg.productRequired, "error");
  const maker = await prisma.manufacturer.findUnique({ where: { id: manufacturerId }, select: { slug: true } });
  if (!maker) back(path, t.msg.makerNotFound, "error");

  let slug = slugify(text(form, "slug", 80));
  const taken = async (s: string) => !!(await prisma.product.findFirst({ where: { slug: s, NOT: id ? { id } : undefined } }));
  if (!slug || (await taken(slug))) slug = await uniqueSlug(slug || `${maker!.slug}-${name}`, maker!.slug, taken);

  const newPhotos = filesOf(form, "photos");
  const plan = filesOf(form, "plan")[0];
  for (const f of newPhotos) if (fileError(t, f)) back(path, fileError(t, f)!, "error");
  if (plan && fileError(t, plan, true)) back(path, fileError(t, plan, true)!, "error");

  const existing = id ? await prisma.product.findUnique({ where: { id }, select: { images: true, floorPlanUrl: true } }) : null;
  const removed = new Set(form.getAll("removeImage").map(String));
  const images = (existing?.images ?? []).filter((u) => !removed.has(u));
  for (const f of newPhotos) images.push(await uploadFile(f, `makers/${maker!.slug}/${slug}`));
  const floorPlanUrl = plan ? await uploadFile(plan, `makers/${maker!.slug}/${slug}`) : bool(form, "removePlan") ? null : (existing?.floorPlanUrl ?? null);

  const category = text(form, "category", 20);
  const data = {
    slug,
    manufacturerId,
    name,
    category: categories.some((c) => c.id === category) ? category : "trailer",
    usages: form.getAll("usages").map(String).filter((u) => usages.some((x) => x.id === u)),
    priceYen: int(form, "priceYen"),
    priceNote: text(form, "priceNote", 200),
    lengthCm: int(form, "lengthCm"),
    widthCm: int(form, "widthCm"),
    heightCm: int(form, "heightCm"),
    areaM2: float(form, "areaM2"),
    weightKg: int(form, "weightKg"),
    chassis: opt(form, "chassis"),
    materials: opt(form, "materials"),
    insulation: opt(form, "insulation"),
    layout: opt(form, "layout"),
    capacity: opt(form, "capacity", 100),
    customization: opt(form, "customization"),
    warranty: opt(form, "warranty"),
    delivery: opt(form, "delivery"),
    license: opt(form, "license"),
    registration: opt(form, "registration"),
    utilities: opt(form, "utilities"),
    installation: opt(form, "installation"),
    features: list(text(form, "features"), /\n/),
    sourceUrl: url(text(form, "sourceUrl", 300)),
    popular: bool(form, "popular"),
    isNew: bool(form, "isNew"),
    sponsored: bool(form, "sponsored"),
    sortOrder: int(form, "sortOrder") ?? 0,
    images,
    floorPlanUrl,
  };
  const saved = id ? await prisma.product.update({ where: { id }, data }) : await prisma.product.create({ data: { ...data, status: "PENDING" } });
  refreshCatalog();
  back(`/admin/products/${saved.id}`, t.msg.productSaved);
}

export async function deleteProduct(form: FormData) {
  await requireAdmin();
  const p = await prisma.product.delete({ where: { id: text(form, "id", 50) } });
  refreshCatalog();
  back(`/admin/makers/${p.manufacturerId}`, (await getT()).t.msg.productDeleted);
}

// ---------- Demandes (leads) ----------

export async function resendLead(form: FormData) {
  await requireAdmin();
  const lead = await prisma.quoteRequest.findUnique({
    where: { id: text(form, "id", 50) },
    include: { manufacturer: true, product: true },
  });
  if (!lead) return;
  const { t } = await getT();
  if (!mailEnabled()) back("/admin/leads", t.msg.mailOff, "error");
  const to = lead.manufacturer?.contactEmail || lead.manufacturer?.email;
  if (!to) back("/admin/leads", t.msg.noMakerEmail, "error");
  const r = await sendMail({
    to: [to!],
    replyTo: lead.email,
    bccAdmin: true,
    subject: `【MOVAH】お問い合わせ：${lead.fullName} 様`,
    text: [
      `${lead.manufacturer!.name} ご担当者様`,
      "",
      "MOVAH経由でお問い合わせが届きました。このメールに返信すると、お客様へ直接届きます。",
      "",
      `お名前：${lead.fullName}`,
      `メール：${lead.email}`,
      `電話番号：${lead.phone ?? "—"}`,
      `都道府県・住所：${lead.prefecture ?? "—"}`,
      lead.product ? `対象の製品：${lead.product.name}` : "",
      `ご予算：${lead.budgetYen ? `${lead.budgetYen.toLocaleString("ja-JP")}円` : "—"}`,
      `利用目的：${lead.usage ?? "—"}`,
      "",
      lead.message ?? "",
    ].join("\n"),
  });
  await prisma.quoteRequest.update({
    where: { id: lead.id },
    data: r.ok ? { status: "SENT", sentAt: new Date(), emailError: null } : { status: "FAILED", emailError: r.error },
  });
  back("/admin/leads", r.ok ? t.msg.leadSent : t.msg.leadFailed(r.error), r.ok ? "ok" : "error");
}

export async function archiveLead(form: FormData) {
  await requireAdmin();
  await prisma.quoteRequest.update({ where: { id: text(form, "id", 50) }, data: { status: "ARCHIVED" } });
  back("/admin/leads", (await getT()).t.msg.leadArchived);
}
