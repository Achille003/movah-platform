import { prisma } from "@/lib/prisma";
import { getManufacturer, getProduct } from "@/data/catalog";
import ja from "@/i18n/messages/ja";
import { isLocale } from "@/i18n/locales";

const str = (v: unknown, max = 2000) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Le client traduit lui-même les codes d'erreur : "invalid" | "consent" | "generic".
const fail = (error: "invalid" | "consent" | "generic", status: number) => Response.json({ error }, { status });

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return fail("invalid", 400);

  const fullName = str(body.fullName, 100);
  const email = str(body.email, 200);
  if (!fullName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fail("invalid", 400);
  }
  if (body.consent !== true) {
    return fail("consent", 400);
  }

  const product = getProduct(str(body.productId));
  const makerIds: string[] = Array.isArray(body.manufacturerIds) ? body.manufacturerIds.filter((x: unknown) => typeof x === "string") : [];
  const makerNames = makerIds.map((id) => getManufacturer(id)?.name).filter(Boolean);
  // Montant déjà converti en yens par le client (saisi en 万円 en japonais, en yens ailleurs).
  const budgetYen = Number(body.budgetYen);
  // L'équipe MOVAH lit les demandes en japonais : l'usage est stocké avec son libellé japonais.
  const usageId = str(body.usage, 50);
  const usage = usageId in ja.usages ? ja.usages[usageId as keyof typeof ja.usages] : usageId;
  const locale = isLocale(body.locale) ? body.locale : null;

  // Les références produit/fabricant sont stockées en texte : le catalogue est
  // encore en fichier statique (src/data/catalog.ts), pas encore lu depuis la DB.
  const header = [
    `種別: ${body.type === "ad" ? "広告・掲載" : "見積もり・資料請求"}`,
    product && `製品: ${product.name}`,
    makerNames.length > 0 && `メーカー: ${makerNames.join("、")}`,
    locale && locale !== "ja" && `言語: ${locale}`,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    await prisma.quoteRequest.create({
      data: {
        fullName,
        email,
        phone: str(body.phone, 50) || null,
        prefecture: str(body.prefecture, 100) || null,
        budgetYen: Number.isFinite(budgetYen) && budgetYen > 0 ? Math.round(budgetYen) : null,
        usage: usage || null,
        message: `${header}\n\n${str(body.message)}`.trim(),
        consent: true,
      },
    });
  } catch (e) {
    console.error("[contact] DB error", e);
    return fail("generic", 500);
  }

  return Response.json({ ok: true });
}
