import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import type { ListingStatus } from "@/generated/prisma/client";
import { Flash, PageTitle, STATUS_LABEL, StatusBadge } from "../../ui";

export const metadata: Metadata = { title: "Constructeurs" };

const SOURCE: Record<string, string> = { SEED: "Démarrage", FORM: "Formulaire", ADMIN: "Admin" };

export default async function MakersPage({ searchParams }: { searchParams: Promise<{ status?: string; ok?: string; error?: string }> }) {
  const sp = await searchParams;
  const status = (Object.keys(STATUS_LABEL).includes(sp.status ?? "") ? sp.status : undefined) as ListingStatus | undefined;
  const [makers, counts] = await Promise.all([
    prisma.manufacturer.findMany({
      where: status ? { status } : undefined,
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      include: { products: { select: { status: true } } },
    }),
    prisma.manufacturer.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const count = (s: string) => counts.find((c) => c.status === s)?._count._all ?? 0;
  const tabs = [["", "Tous", counts.reduce((a, c) => a + c._count._all, 0)], ...Object.entries(STATUS_LABEL).map(([k, v]) => [k, v, count(k)])] as const;

  return (
    <>
      <PageTitle title="Constructeurs">
        <Link href="/admin/makers/new" className="btn-primary py-2!">
          <Plus className="size-4" /> Ajouter un constructeur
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
              <th className="p-3">Nom</th>
              <th className="p-3">Statut</th>
              <th className="p-3">Modèles (publiés / en attente)</th>
              <th className="p-3">Contact</th>
              <th className="p-3">Origine</th>
              <th className="p-3">Reçu le</th>
            </tr>
          </thead>
          <tbody>
            {makers.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-movah-wine/60">
                  Aucun constructeur.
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
                <td className="p-3 text-xs">{m.contactEmail ?? <span className="text-red-700">aucun e-mail de réception</span>}</td>
                <td className="p-3 text-xs">{SOURCE[m.source]}</td>
                <td className="p-3 text-xs whitespace-nowrap">{m.createdAt.toLocaleDateString("fr-FR", { timeZone: "Asia/Tokyo" })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
