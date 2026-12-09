import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { dailyStats, fmtDate, fmtYen, lastDays, makerStats, siteTotals } from "@/lib/stats";
import { mailEnabled } from "@/lib/mail";
import DailyChart from "../DailyChart";
import StatsTable from "../StatsTable";
import { PageTitle } from "../ui";
import { getT } from "../i18n";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).t.nav.dashboard };
}

const PERIODS = [7, 30, 90];

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const days = PERIODS.includes(Number((await searchParams).days)) ? Number((await searchParams).days) : 30;
  const { from, to } = lastDays(days);
  const [totals, daily, makers, recent, pendingMakers, pendingProducts] = await Promise.all([
    siteTotals(from, to),
    dailyStats(from, to),
    makerStats(from, to),
    prisma.event.findMany({
      orderBy: { createdAt: "desc" },
      take: 25,
      include: { manufacturer: { select: { name: true, id: true } }, product: { select: { name: true } } },
    }),
    prisma.manufacturer.count({ where: { status: "PENDING" } }),
    prisma.product.count({ where: { status: "PENDING" } }),
  ]);
  const amount = makers.reduce((s, m) => s + m.amount, 0);
  const { t, intl } = await getT();
  const kpiValues = [totals.visitors, totals.clicks, totals.leads, fmtYen(amount)];

  return (
    <>
      <PageTitle title={t.nav.dashboard}>
        <div className="flex gap-1 rounded-full bg-white p-1 text-sm font-bold shadow-sm" role="group" aria-label={t.dash.period}>
          {PERIODS.map((p) => (
            <Link key={p} href={`/admin?days=${p}`} className={`rounded-full px-3 py-1 ${p === days ? "bg-movah-burgundy text-white" : "hover:bg-movah-rose"}`}>
              {t.dash.days(p)}
            </Link>
          ))}
        </div>
      </PageTitle>

      {(pendingMakers > 0 || pendingProducts > 0) && (
        <Link href="/admin/makers?status=PENDING" className="mb-6 block rounded-2xl bg-amber-100 p-4 font-bold text-amber-900 hover:underline">
          {t.dash.pending(pendingMakers, pendingProducts)}
        </Link>
      )}
      {!mailEnabled() && (
        <p className="mb-6 rounded-2xl bg-white p-4 text-sm text-movah-wine">
          <strong>{t.dash.mailOffTitle}</strong>
          {t.dash.mailOff}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {t.dash.kpi.map(([label, hint], i) => (
          <div key={label} className="card p-5">
            <p className="text-sm font-bold text-movah-wine/70">{label}</p>
            <p className="mt-1 text-3xl font-black">{kpiValues[i]}</p>
            <p className="mt-1 text-xs text-movah-wine/50">{hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <DailyChart data={daily} title={t.dash.chartTitle(days)} />
      </div>

      <h2 className="mt-10 mb-3 text-xl font-black">{t.dash.byMaker}</h2>
      <StatsTable rows={makers} />
      <p className="mt-2 text-xs text-movah-wine/60">
        {t.dash.dedupe}
      </p>

      <h2 className="mt-10 mb-3 text-xl font-black">{t.dash.recent}</h2>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-movah-rose text-left text-xs">
            <tr>
              {t.dash.cols.map((c) => (
                <th key={c} className="p-3">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recent.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-movah-wine/60">
                  {t.dash.noActivity}
                </td>
              </tr>
            )}
            {recent.map((e) => (
              <tr key={e.id} className="border-t">
                <td className="p-3 whitespace-nowrap">{fmtDate(e.createdAt, intl)}</td>
                <td className="p-3">{t.event[e.type]}</td>
                <td className="p-3">{e.manufacturer ? <Link href={`/admin/makers/${e.manufacturer.id}`} className="hover:underline">{e.manufacturer.name}</Link> : "—"}</td>
                <td className="p-3">{e.product?.name ?? "—"}</td>
                <td className="p-3 font-mono text-xs" title={t.dash.visitorId}>
                  {e.visitorId.slice(0, 8)}
                </td>
                <td className="p-3">{e.locale ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
