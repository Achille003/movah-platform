import "server-only";
// Statistiques du modèle économique. Toutes les périodes sont en heure du Japon (JST).
//
// Définitions :
// - Clic facturable = ouverture de la page du constructeur ou d'un de ses modèles,
//   clic vers son site officiel ou sur son téléphone. Le même visiteur qui refait la même
//   action dans les 30 minutes n'est compté qu'une fois (dédoublonnage à l'enregistrement).
// - Visiteur unique = identifiant anonyme distinct (un navigateur).
// - Contact (lead) = demande envoyée à ce constructeur par le formulaire.
// - Montant = clics facturables × prix par clic + contacts × prix par contact.
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

const JST = 9 * 3600 * 1000;
export const BILLABLE = ["MAKER_VIEW", "PRODUCT_VIEW", "WEBSITE_CLICK", "PHONE_CLICK"] as const;

/** Début du jour JST (en UTC) décalé de `offsetDays`. */
function jstDayStart(offsetDays = 0) {
  const now = new Date(Date.now() + JST);
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + offsetDays) - JST);
}

export function lastDays(days: number) {
  return { from: jstDayStart(-(days - 1)), to: jstDayStart(1) };
}

/** « 2026-12 » -> mois JST [début, fin[. */
export function monthRange(month: string) {
  const [y, m] = month.split("-").map(Number);
  return { from: new Date(Date.UTC(y, m - 1, 1) - JST), to: new Date(Date.UTC(y, m, 1) - JST) };
}

export function currentMonth() {
  const d = new Date(Date.now() + JST);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export type MakerStats = {
  id: string;
  slug: string;
  name: string;
  status: string;
  cpcYen: number;
  leadPriceYen: number;
  makerViews: number;
  productViews: number;
  websiteClicks: number;
  phoneClicks: number;
  compareAdds: number;
  visitors: number;
  billable: number;
  leads: number;
  amount: number;
  lastActivity: Date | null;
};

export async function makerStats(from: Date, to: Date, makerId?: string): Promise<MakerStats[]> {
  const rows = await prisma.$queryRaw<Omit<MakerStats, "billable" | "leads" | "amount">[]>`
    SELECT m.id, m.slug, m.name, m.status::text AS status, m."cpcYen", m."leadPriceYen",
      COUNT(e.id) FILTER (WHERE e.type = 'MAKER_VIEW')::int     AS "makerViews",
      COUNT(e.id) FILTER (WHERE e.type = 'PRODUCT_VIEW')::int   AS "productViews",
      COUNT(e.id) FILTER (WHERE e.type = 'WEBSITE_CLICK')::int  AS "websiteClicks",
      COUNT(e.id) FILTER (WHERE e.type = 'PHONE_CLICK')::int    AS "phoneClicks",
      COUNT(e.id) FILTER (WHERE e.type = 'COMPARE_ADD')::int    AS "compareAdds",
      COUNT(DISTINCT e."visitorId")::int                        AS visitors,
      MAX(e."createdAt")                                        AS "lastActivity"
    FROM "Manufacturer" m
    LEFT JOIN "Event" e ON e."manufacturerId" = m.id AND e."createdAt" >= ${from} AND e."createdAt" < ${to}
    ${makerId ? Prisma.sql`WHERE m.id = ${makerId}` : Prisma.empty}
    GROUP BY m.id
  `;
  const leads = await prisma.quoteRequest.groupBy({
    by: ["manufacturerId"],
    where: { createdAt: { gte: from, lt: to }, manufacturerId: makerId ?? { not: null } },
    _count: { _all: true },
  });
  const leadMap = new Map(leads.map((l) => [l.manufacturerId, l._count._all]));
  return rows
    .map((r) => {
      const billable = r.makerViews + r.productViews + r.websiteClicks + r.phoneClicks;
      const l = leadMap.get(r.id) ?? 0;
      return { ...r, billable, leads: l, amount: billable * r.cpcYen + l * r.leadPriceYen };
    })
    .sort((a, b) => b.billable + b.leads * 10 - (a.billable + a.leads * 10) || a.name.localeCompare(b.name));
}

export type DayStats = { day: string; clicks: number; visitors: number; leads: number };

/** Une ligne par jour JST de la période (jours sans activité inclus, à 0). */
export async function dailyStats(from: Date, to: Date, makerId?: string): Promise<DayStats[]> {
  const rows = await prisma.$queryRaw<DayStats[]>`
    SELECT to_char(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Tokyo', 'YYYY-MM-DD') AS day,
      COUNT(*) FILTER (WHERE type IN ('MAKER_VIEW','PRODUCT_VIEW','WEBSITE_CLICK','PHONE_CLICK'))::int AS clicks,
      COUNT(DISTINCT "visitorId")::int AS visitors,
      COUNT(*) FILTER (WHERE type = 'CONTACT_SENT')::int AS leads
    FROM "Event"
    WHERE "createdAt" >= ${from} AND "createdAt" < ${to}
    ${makerId ? Prisma.sql`AND "manufacturerId" = ${makerId}` : Prisma.empty}
    GROUP BY day ORDER BY day
  `;
  const byDay = new Map(rows.map((r) => [r.day, r]));
  const out: DayStats[] = [];
  for (let t = from.getTime(); t < to.getTime(); t += 24 * 3600 * 1000) {
    const day = new Date(t + JST).toISOString().slice(0, 10);
    out.push(byDay.get(day) ?? { day, clicks: 0, visitors: 0, leads: 0 });
  }
  return out;
}

/** Totaux du site sur la période (visiteurs uniques comptés une seule fois, tous constructeurs confondus). */
export async function siteTotals(from: Date, to: Date) {
  const [row] = await prisma.$queryRaw<{ visitors: number; clicks: number; events: number }[]>`
    SELECT COUNT(DISTINCT "visitorId")::int AS visitors,
      COUNT(*) FILTER (WHERE type IN ('MAKER_VIEW','PRODUCT_VIEW','WEBSITE_CLICK','PHONE_CLICK'))::int AS clicks,
      COUNT(*)::int AS events
    FROM "Event" WHERE "createdAt" >= ${from} AND "createdAt" < ${to}
  `;
  const leads = await prisma.quoteRequest.count({ where: { createdAt: { gte: from, lt: to } } });
  return { ...row, leads };
}

export const fmtYen = (v: number) => `${v.toLocaleString("ja-JP")} ¥`;
export const fmtDate = (d: Date, intl = "ja-JP") =>
  d.toLocaleString(intl, { timeZone: "Asia/Tokyo", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
