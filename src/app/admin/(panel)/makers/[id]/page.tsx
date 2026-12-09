import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { dailyStats, fmtDate, lastDays, makerStats } from "@/lib/stats";
import MakerForm from "../../../MakerForm";
import StatsTable from "../../../StatsTable";
import DailyChart from "../../../DailyChart";
import ConfirmButton from "../../../ConfirmButton";
import { deleteMaker, setMakerStatus, setProductStatus } from "../../../actions";
import { Flash, PageTitle, StatusBadge } from "../../../ui";
import { getT } from "../../../i18n";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).t.maker.pageTitle };
}

export default async function MakerAdminPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const m = await prisma.manufacturer.findUnique({
    where: { id },
    include: { products: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] } },
  });
  if (!m) notFound();
  const { from, to } = lastDays(30);
  const [stats, daily, leads] = await Promise.all([
    makerStats(from, to, m.id),
    dailyStats(from, to, m.id),
    prisma.quoteRequest.findMany({ where: { manufacturerId: m.id }, orderBy: { createdAt: "desc" }, take: 10 }),
  ]);
  const pendingProducts = m.products.filter((p) => p.status === "PENDING").length;
  const { t: all, intl } = await getT();
  const t = all.maker;

  return (
    <>
      <Link href="/admin/makers" className="mb-4 inline-flex items-center gap-1 text-sm font-bold hover:underline">
        <ArrowLeft className="size-4" /> {all.nav.makers}
      </Link>
      <PageTitle title={m.name}>
        <div className="flex items-center gap-2">
          <StatusBadge status={m.status} />
          {m.status === "PUBLISHED" && (
            <Link href={`/manufacturers/${m.slug}`} target="_blank" className="flex items-center gap-1 text-sm underline">
              {all.common.viewOnSite} <ExternalLink className="size-3.5" />
            </Link>
          )}
        </div>
      </PageTitle>
      <Flash sp={sp} />

      {/* Validation */}
      <section className="card mb-6 flex flex-wrap items-center gap-3 p-5">
        <p className="mr-auto text-sm">
          {m.status === "PENDING" ? (
            <>
              <strong>{t.pending}</strong> {t.pendingText}
            </>
          ) : m.status === "PUBLISHED" ? (
            all.common.visible
          ) : (
            all.common.notVisible
          )}
        </p>
        {m.status !== "PUBLISHED" && (
          <form action={setMakerStatus}>
            <input type="hidden" name="id" value={m.id} />
            <input type="hidden" name="status" value="PUBLISHED" />
            <input type="hidden" name="withProducts" value="on" />
            <button className="btn-accent py-2!">{t.publishWith(pendingProducts)}</button>
          </form>
        )}
        {m.status === "PUBLISHED" && (
          <form action={setMakerStatus}>
            <input type="hidden" name="id" value={m.id} />
            <input type="hidden" name="status" value="HIDDEN" />
            <button className="btn-outline py-2!">{all.common.hideFromSite}</button>
          </form>
        )}
        {m.status === "PENDING" && (
          <form action={setMakerStatus}>
            <input type="hidden" name="id" value={m.id} />
            <input type="hidden" name="status" value="REJECTED" />
            <button className="btn-outline py-2!">{all.common.reject}</button>
          </form>
        )}
        <form action={deleteMaker}>
          <input type="hidden" name="id" value={m.id} />
          <ConfirmButton message={t.confirmDelete(m.name, m.products.length)} className="text-sm text-red-700 underline">
            {all.common.delete}
          </ConfirmButton>
        </form>
      </section>

      {/* Modèles */}
      <section className="mb-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-black">{t.models(m.products.length)}</h2>
          <Link href={`/admin/products/new?maker=${m.id}`} className="btn-outline py-2!">
            <Plus className="size-4" /> {t.addModel}
          </Link>
        </div>
        <div className="card divide-y">
          {m.products.length === 0 && <p className="p-5 text-sm text-movah-wine/60">{t.noModels}</p>}
          {m.products.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center gap-3 p-4">
              {p.images[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.images[0]} alt="" className="size-14 rounded-lg object-cover" />
              ) : (
                <span className="grid size-14 place-items-center rounded-lg bg-movah-rose text-[10px] text-movah-wine/60">{t.noPhoto}</span>
              )}
              <div className="mr-auto">
                <Link href={`/admin/products/${p.id}`} className="font-bold hover:underline">
                  {p.name}
                </Link>
                <p className="text-xs text-movah-wine/60">
                  {p.priceYen ? `${p.priceYen.toLocaleString("ja-JP")} ¥` : t.noPrice} · {t.photos(p.images.length)}
                </p>
              </div>
              <StatusBadge status={p.status} />
              <form action={setProductStatus}>
                <input type="hidden" name="id" value={p.id} />
                <input type="hidden" name="back" value={`/admin/makers/${m.id}`} />
                <input type="hidden" name="status" value={p.status === "PUBLISHED" ? "HIDDEN" : "PUBLISHED"} />
                <button className="text-sm underline">{p.status === "PUBLISHED" ? all.common.hide : all.common.publish}</button>
              </form>
              <Link href={`/admin/products/${p.id}`} className="text-sm underline">
                {all.common.edit}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Statistiques 30 jours */}
      <section className="mb-6 space-y-4">
        <h2 className="text-xl font-black">{t.stats30}</h2>
        <StatsTable rows={stats} showStatus={false} />
        <DailyChart data={daily} title={t.chartTitle} />
      </section>

      {/* Dernières demandes */}
      <section className="mb-6">
        <h2 className="mb-3 text-xl font-black">{t.recentLeads}</h2>
        <div className="card divide-y text-sm">
          {leads.length === 0 && <p className="p-5 text-movah-wine/60">{t.noLeads}</p>}
          {leads.map((l) => (
            <div key={l.id} className="flex flex-wrap gap-3 p-4">
              <span className="whitespace-nowrap text-movah-wine/60">{fmtDate(l.createdAt, intl)}</span>
              <span className="font-bold">{l.fullName}</span>
              <span>{l.email}</span>
              <span className="ml-auto text-xs">{l.status === "SENT" ? t.sent : t.notSent}</span>
            </div>
          ))}
        </div>
      </section>

      <h2 className="mb-3 text-xl font-black">{t.editListing}</h2>
      <MakerForm m={m} />
    </>
  );
}
