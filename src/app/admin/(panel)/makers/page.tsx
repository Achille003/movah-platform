import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import type { ListingStatus } from "@/generated/prisma/client";
import { Flash, PageTitle, STATUSES, StatusBadge } from "../../ui";
import { getT } from "../../i18n";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).t.nav.makers };
}

export default async function MakersPage({ searchParams }: { searchParams: Promise<{ status?: string; ok?: string; error?: string }> }) {
  const sp = await searchParams;
  const { t, intl } = await getT();
  const status = ((STATUSES as readonly string[]).includes(sp.status ?? "") ? sp.status : undefined) as ListingStatus | undefined;
  const [makers, counts] = await Promise.all([
    prisma.manufacturer.findMany({
      where: status ? { status } : undefined,
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      include: { products: { select: { status: true } } },
    }),
    prisma.manufacturer.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const count = (s: string) => counts.find((c) => c.status === s)?._count._all ?? 0;
  const tabs = [["", t.makers.all, counts.reduce((a, c) => a + c._count._all, 0)], ...STATUSES.map((k) => [k, t.status[k], count(k)])] as const;

  return (
    <>
      <PageTitle title={t.nav.makers}>
        <Link href="/admin/makers/new" className="btn-primary py-2!">
          <Plus className="size-4" /> {t.makers.add}
        </Link>
      </PageTitle>
      <Flash sp={sp} />
      <div className="mb-4 flex flex-wrap gap-1">
        {tabs.map(([k, label, n]) => (
          <Link
            key={k}
            href={k ? `/admin/makers?status=${k}` : "/admin/makers"}
            className={`rounded-full px-3 py-1 text-sm font-bold ${(status ?? "") === k ? "bg-movah-burgundy text-white" : "bg-white hover:bg-movah-rose"}`}
          >
            {label} ({n})
          </Link>
        ))}
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-movah-rose text-left text-xs">
            <tr>
              {t.makers.cols.map((c) => (
                <th key={c} className="p-3">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {makers.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-movah-wine/60">
                  {t.makers.empty}
                </td>
              </tr>
            )}
            {makers.map((m) => (
              <tr key={m.id} className="border-t hover:bg-movah-cream">
                <td className="p-3 font-bold">
                  <Link href={`/admin/makers/${m.id}`} className="hover:underline">
                    {m.name}
                  </Link>
                  {m.sponsored && <span className="ml-2 rounded-full bg-movah-burgundy px-1.5 text-[10px] text-white">PR</span>}
                </td>
                <td className="p-3">
                  <StatusBadge status={m.status} />
                </td>
                <td className="p-3">
                  {m.products.filter((p) => p.status === "PUBLISHED").length} / {m.products.filter((p) => p.status === "PENDING").length}
                </td>
                <td className="p-3 text-xs">{m.contactEmail ?? <span className="text-red-700">{t.makers.noContact}</span>}</td>
                <td className="p-3 text-xs">{t.makers.source[m.source]}</td>
                <td className="p-3 text-xs whitespace-nowrap">{m.createdAt.toLocaleDateString(intl, { timeZone: "Asia/Tokyo" })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
