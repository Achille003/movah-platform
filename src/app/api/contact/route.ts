import { prisma } from "@/lib/prisma";
import { getManufacturer, getProduct } from "@/data/catalog";

const str = (v: unknown, max = 2000) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return Response.json({ error: "不正なリクエストです。" }, { status: 400 });

  const fullName = str(body.fullName, 100);
  const email = str(body.email, 200);
  if (!fullName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "お名前とメールアドレスを正しく入力してください。" }, { status: 400 });
  }
  if (body.consent !== true) {
    return Response.json({ error: "個人情報の取り扱いへの同意が必要です。" }, { status: 400 });
  }

  const product = getProduct(str(body.productId));
  const makerIds: string[] = Array.isArray(body.manufacturerIds) ? body.manufacturerIds.filter((x: unknown) => typeof x === "string") : [];
  const makerNames = makerIds.map((id) => getManufacturer(id)?.name).filter(Boolean);
  const budget = Number(body.budget);

  // Les références produit/fabricant sont stockées en texte : le catalogue est
  // encore en fichier statique (src/data/catalog.ts), pas encore lu depuis la DB.
  const header = [
    `種別: ${body.type === "ad" ? "広告・掲載" : "見積もり・資料請求"}`,
    product && `製品: ${product.name}`,
    makerNames.length > 0 && `メーカー: ${makerNames.join("、")}`,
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
        budgetYen: Number.isFinite(budget) && budget > 0 ? Math.round(budget * 10_000) : null,
        usage: str(body.usage, 100) || null,
        message: `${header}\n\n${str(body.message)}`.trim(),
        consent: true,
      },
    });
  } catch (e) {
    console.error("[contact] DB error", e);
    return Response.json({ error: "現在送信できません。時間をおいて再度お試しください。" }, { status: 500 });
  }

  return Response.json({ ok: true });
}
