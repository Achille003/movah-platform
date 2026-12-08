import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import ja from "@/i18n/messages/ja";
import { isLocale, locales } from "@/i18n/locales";
import { mailEnabled, notifyAdmin, sendMail } from "@/lib/mail";

// Demande d'un visiteur (devis / documentation / publicité).
// - Une ligne QuoteRequest par constructeur choisi : chacun reçoit son propre e-mail
//   et chaque demande compte comme un « lead » facturable pour ce constructeur.
// - Sans constructeur choisi, la demande est adressée à MOVAH.
const str = (v: unknown, max = 2000) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Le client traduit lui-même les codes d'erreur : "invalid" | "consent" | "generic".
const fail = (error: "invalid" | "consent" | "generic", status: number) => Response.json({ error }, { status });

const yen = (v: number | null) => (v == null ? "—" : `${v.toLocaleString("ja-JP")}円`);

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return fail("invalid", 400);

  const fullName = str(body.fullName, 100);
  const email = str(body.email, 200);
  if (!fullName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("invalid", 400);
  if (body.consent !== true) return fail("consent", 400);

  const type = body.type === "ad" ? "ad" : "quote";
  const product = str(body.productId, 120)
    ? await prisma.product.findFirst({ where: { slug: str(body.productId, 120), status: "PUBLISHED" }, select: { id: true, name: true, manufacturerId: true } })
    : null;
  const makerSlugs: string[] = Array.isArray(body.manufacturerIds)
    ? body.manufacturerIds.filter((x: unknown): x is string => typeof x === "string").slice(0, 10)
    : [];
  const makers =
    type === "quote" && makerSlugs.length > 0
      ? await prisma.manufacturer.findMany({
          where: { slug: { in: makerSlugs }, status: "PUBLISHED" },
          select: { id: true, name: true, contactEmail: true, email: true, contactName: true },
        })
      : [];

  // Montant déjà converti en yens par le client (saisi en 万円 en japonais, en yens ailleurs).
  const budgetRaw = Number(body.budgetYen);
  const budgetYen = Number.isFinite(budgetRaw) && budgetRaw > 0 ? Math.round(budgetRaw) : null;
  // Les constructeurs lisent en japonais : l'usage est stocké avec son libellé japonais.
  const usageId = str(body.usage, 50);
  const usage = usageId in ja.usages ? ja.usages[usageId as keyof typeof ja.usages] : usageId || null;
  const locale = isLocale(body.locale) ? body.locale : null;
  const visitorId = /^[\w-]{8,64}$/.test(str(body.visitorId, 64)) ? str(body.visitorId, 64) : null;
  const phone = str(body.phone, 50) || null;
  const prefecture = type === "quote" ? str(body.prefecture, 100) || null : null;
  const company = type === "ad" ? str(body.prefecture, 100) || null : null; // même champ dans le formulaire
  const message = str(body.message) || null;
  const groupId = randomUUID();

  const base = { groupId, type, fullName, email, phone, prefecture, company, budgetYen, usage, message, locale, visitorId, consent: true };

  // Corps de l'e-mail (en japonais : destinataires japonais).
  const langLabel = locale ? (locales.find((l) => l.code === locale)?.label ?? locale) : "日本語";
  const mailBody = (makerName?: string) =>
    [
      makerName ? `${makerName} ご担当者様` : "MOVAH 運営チーム様",
      "",
      `MOVAH（トレーラーハウス・モバイルハウス比較サイト）経由で、${type === "ad" ? "広告・掲載のご相談" : "お見積もり・資料請求"}が届きました。`,
      "このメールに返信すると、お客様へ直接届きます。",
      "",
      `お名前：${fullName}`,
      `メール：${email}`,
      `電話番号：${phone ?? "—"}`,
      type === "ad" ? `会社名：${company ?? "—"}` : `都道府県・住所：${prefecture ?? "—"}`,
      product ? `対象の製品：${product.name}` : null,
      type === "quote" ? `ご予算：${yen(budgetYen)}` : null,
      type === "quote" ? `利用目的：${usage ?? "—"}` : null,
      `お客様の表示言語：${langLabel}`,
      "",
      "メッセージ：",
      message ?? "（なし）",
      "",
      "—",
      "MOVAH｜もっと探求しよう。もっと良い選択をしよう。",
    ]
      .filter((l) => l !== null)
      .join("\n");

  try {
    if (makers.length === 0) {
      const lead = await prisma.quoteRequest.create({ data: { ...base, productId: product?.id } });
      const r = await notifyAdmin(`新しいお問い合わせ：${fullName}`, mailBody());
      await prisma.quoteRequest.update({
        where: { id: lead.id },
        data: r.ok ? { status: "SENT", sentAt: new Date() } : { emailError: r.error },
      });
      return Response.json({ ok: true });
    }

    for (const m of makers) {
      const lead = await prisma.quoteRequest.create({
        data: { ...base, manufacturerId: m.id, productId: product?.manufacturerId === m.id ? product.id : null },
      });
      if (visitorId) {
        await prisma.event.create({
          data: { type: "CONTACT_SENT", visitorId, manufacturerId: m.id, productId: lead.productId, locale, path: "/contact" },
        });
      }
      const to = m.contactEmail || m.email;
      if (!to) {
        await prisma.quoteRequest.update({ where: { id: lead.id }, data: { emailError: "Aucun e-mail de contact pour ce constructeur" } });
        continue;
      }
      if (!mailEnabled()) {
        await prisma.quoteRequest.update({ where: { id: lead.id }, data: { emailError: "RESEND_API_KEY absent : e-mail non envoyé" } });
        continue;
      }
      const r = await sendMail({
        to: [to],
        replyTo: email,
        bccAdmin: true,
        subject: `【MOVAH】${type === "ad" ? "広告・掲載のご相談" : "お見積もり・資料請求"}：${fullName} 様`,
        text: mailBody(m.contactName ? `${m.name} ${m.contactName}` : m.name),
      });
      await prisma.quoteRequest.update({
        where: { id: lead.id },
        data: r.ok ? { status: "SENT", sentAt: new Date() } : { status: "FAILED", emailError: r.error },
      });
    }
  } catch (e) {
    console.error("[contact] erreur", e);
    return fail("generic", 500);
  }

  return Response.json({ ok: true });
}
