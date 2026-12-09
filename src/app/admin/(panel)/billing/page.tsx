import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { currentMonth, fmtYen, makerStats, monthRange } from "@/lib/stats";
import StatsTable from "../../StatsTable";
import { PageTitle } from "../../ui";
import { getT } from "../../i18n";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).t.nav.billing };
}

function shift(month: string, delta: number) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export default async function BillingPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const raw = (await searchParams).month;
  const month = raw && /^\d{4}-\d{2}$/.test(raw) ? raw : currentMonth();
  const { from, to } = monthRange(month);
  const rows = (await makerStats(from, to)).filter((r) => r.billable > 0 || r.leads > 0 || r.status === "PUBLISHED");
  const total = rows.reduce((s, r) => s + r.amount, 0);
  const { t, intl } = await getT();
  const label = new Date(from.getTime() + 9 * 3600 * 1000).toLocaleDateString(intl, { month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <>
      <PageTitle title={t.billing.title(label)}>
        <div className="flex items-center gap-2 text-sm font-bold">
          <Link href={`/admin/billing?month=${shift(month, -1)}`} className="rounded-full bg-white px-3 py-1 hover:bg-movah-rose">
            {t.billing.prev}
          </Link>
          {month !== currentMonth() && (
            <Link href={`/admin/billing?month=${shift(month, 1)}`} className="rounded-full bg-white px-3 py-1 hover:bg-movah-rose">
              {t.billing.next}
            </Link>
          )}
          <a href={`/admin/export?month=${month}`} className="btn-primary py-2!">
            <Download className="size-4" /> {t.billing.exportCsv}
          </a>
        </div>
      </PageTitle>
      <p className="mb-6 text-sm text-movah-wine/70">
        {t.billing.formula} {t.billing.monthTotal}
        <strong>{fmtYen(total)}</strong>
      </p>
      <StatsTable rows={rows} />
    </>
  );
}
