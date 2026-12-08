import { ADMIN_COOKIE, verifySession } from "@/lib/auth";
import { currentMonth, makerStats, monthRange } from "@/lib/stats";

// Export CSV du mois (pour établir les factures). Réservé à l'admin.
export async function GET(req: Request) {
  const cookie = req.headers.get("cookie")?.match(new RegExp(`${ADMIN_COOKIE}=([^;]+)`))?.[1];
  if (!verifySession(cookie ? decodeURIComponent(cookie) : undefined)) return new Response("Non autorisé", { status: 401 });

  const raw = new URL(req.url).searchParams.get("month");
  const month = raw && /^\d{4}-\d{2}$/.test(raw) ? raw : currentMonth();
  const { from, to } = monthRange(month);
  const rows = await makerStats(from, to);
  const head = ["mois", "constructeur", "visiteurs_uniques", "vues_page", "vues_modeles", "clics_site", "clics_tel", "clics_facturables", "demandes", "prix_clic_yen", "prix_demande_yen", "montant_yen"];
  const esc = (v: string | number) => (typeof v === "number" ? String(v) : `"${v.replaceAll('"', '""')}"`);
  const lines = rows.map((r) =>
    [month, r.name, r.visitors, r.makerViews, r.productViews, r.websiteClicks, r.phoneClicks, r.billable, r.leads, r.cpcYen, r.leadPriceYen, r.amount].map(esc).join(","),
  );
  // BOM : Excel ouvre correctement les noms japonais.
  return new Response("﻿" + [head.join(","), ...lines].join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="movah-facturation-${month}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
