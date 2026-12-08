import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { dailyStats, fmtDate, fmtYen, lastDays, makerStats, siteTotals } from "@/lib/stats";
import { mailEnabled } from "@/lib/mail";
import DailyChart from "../DailyChart";
import StatsTable from "../StatsTable";
import { PageTitle } from "../ui";

export const metadata: Metadata = { title: "Tableau de bord" };

const PERIODS = [7, 30, 90];
const EVENT_LABEL: Record<string, string> = {
  MAKER_VIEW: "Page constructeur",
  PRODUCT_VIEW: "Fiche modèle",
  WEBSITE_CLICK: "Clic site officiel",
  PHONE_CLICK: "Clic téléphone",
  COMPARE_ADD: "Ajout comparateur",
  CONTACT_SENT: "Demande envoyée",
};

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

  return (
    <>
      <PageTitle title="Tableau de bord">
        <div className="flex gap-1 rounded-full bg-white p-1 text-sm font-bold shadow-sm" role="group" aria-label="Période">
          {PERIODS.map((p) => (
            <Link key={p} href={`/admin?days=${p}`} className={`rounded-full px-3 py-1 ${p === days ? "bg-movah-burgundy text-white" : "hover:bg-movah-rose"}`}>
              {p} jours
            </Link>
          ))}
        </div>
      </PageTitle>

      {(pendingMakers > 0 || pendingProducts > 0) && (
        <Link href="/admin/makers?status=PENDING" className="mb-6 block rounded-2xl bg-amber-100 p-4 font-bold text-amber-900 hover:underline">
          {pendingMakers} constructeur(s) et {pendingProducts} modèle(s) en attente de validation →
        </Link>
      )}
      {!mailEnabled() && (
        <p className="mb-6 rounded-2xl bg-white p-4 text-sm text-movah-wine">
          <strong>E-mails désactivés :</strong> ajoutez <code>RESEND_API_KEY</code> dans <code>.env</code> pour que les demandes partent automatiquement chez les
          constructeurs. En attendant, elles sont enregistrées dans « Demandes ».
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Visiteurs uniques", totals.visitors, "navigateurs distincts sur la période"],
          ["Clics facturables", totals.clicks, "pages constructeur / modèle, site, téléphone"],
          ["Demandes envoyées", totals.leads, "formulaire de contact"],
          ["Montant estimé", fmtYen(amount), "selon les tarifs de chaque constructeur"],
        ].map(([label, value, hint]) => (
          <div key={label as string} className="card p-5">
            <p className="text-sm font-bold text-movah-wine/70">{label}</p>
            <p className="mt-1 text-3xl font-black">{value}</p>
            <p className="mt-1 text-xs text-movah-wine/50">{hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <DailyChart data={daily} title={`Clics facturables par jour — ${days} derniers jours`} />
      </div>

      <h2 className="mt-10 mb-3 text-xl font-black">Par constructeur</h2>
      <StatsTable rows={makers} />
      <p className="mt-2 text-xs text-movah-wine/60">
        Un même visiteur qui refait la même action sur le même constructeur dans les 30 minutes n&apos;est compté qu&apos;une fois. Les robots et vos propres visites
        (connecté à l&apos;admin) ne sont pas comptés.
      </p>

      <h2 className="mt-10 mb-3 text-xl font-black">Dernières activités</h2>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-movah-rose text-left text-xs">
            <tr>
              <th className="p-3">Quand (JST)</th>
              <th className="p-3">Action</th>
              <th className="p-3">Constructeur</th>
              <th className="p-3">Modèle</th>
              <th className="p-3">Visiteur</th>
              <th className="p-3">Langue</th>
            </tr>
          </thead>
          <tbody>
            {recent.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-movah-wine/60">
                  Aucune activité pour l&apos;instant.
                </td>
              </tr>
            )}
            {recent.map((e) => (
              <tr key={e.id} className="border-t">
                <td className="p-3 whitespace-nowrap">{fmtDate(e.createdAt)}</td>
                <td className="p-3">{EVENT_LABEL[e.type]}</td>
                <td className="p-3">{e.manufacturer ? <Link href={`/admin/makers/${e.manufacturer.id}`} className="hover:underline">{e.manufacturer.name}</Link> : "—"}</td>
                <td className="p-3">{e.product?.name ?? "—"}</td>
                <td className="p-3 font-mono text-xs" title="Identifiant anonyme du navigateur">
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
