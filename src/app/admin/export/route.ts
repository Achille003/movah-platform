import { ADMIN_COOKIE, verifySession } from "@/lib/auth";
import { currentMonth, makerStats, monthRange } from "@/lib/stats";
import { ADMIN_LANG_COOKIE, adminDict, adminLocaleFrom } from "../i18n";

// Export CSV du mois (pour établir les factures). Réservé à l'admin.
export async function GET(req: Request) {
  const cookieOf = (name: string) => req.headers.get("cookie")?.match(new RegExp(`(?:^|; )${name}=([^;]+)`))?.[1];
  const cookie = cookieOf(ADMIN_COOKIE);
  if (!verifySession(cookie ? decodeURIComponent(cookie) : undefined)) return new Response("Unauthorized", { status: 401 });
  const { t } = adminDict(adminLocaleFrom(cookieOf(ADMIN_LANG_COOKIE)));

  const raw = new URL(req.url).searchParams.get("month");
  const month = raw && /^\d{4}-\d{2}$/.test(raw) ? raw : currentMonth();
  const { from, to } = monthRange(month);
  const rows = await makerStats(from, to);
  const head = t.billing.csv;
  const esc = (v: string | number) => (typeof v === "number" ? String(v) : `"${v.replaceAll('"', '""')}"`);
  const lines = rows.map((r) =>
    [month, r.name, r.visitors, r.makerViews, r.productViews, r.websiteClicks, r.phoneClicks, r.billable, r.leads, r.cpcYen, r.leadPriceYen, r.amount].map(esc).join(","),
  );
  // BOM : Excel ouvre correctement les noms japonais.
  return new Response("﻿" + [head.join(","), ...lines].join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="movah-${t.billing.csvFile}-${month}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
