import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { fmtDate } from "@/lib/stats";
import { mailEnabled } from "@/lib/mail";
import { archiveLead, resendLead } from "../../actions";
import { Flash, PageTitle } from "../../ui";

export const metadata: Metadata = { title: "Demandes" };

const STATUS: Record<string, [string, string]> = {
  NEW: ["Non envoyée", "bg-amber-100 text-amber-900"],
  SENT: ["E-mail envoyé", "bg-green-100 text-green-900"],
  FAILED: ["Échec d'envoi", "bg-red-100 text-red-800"],
  ARCHIVED: ["Archivée", "bg-gray-200 text-gray-700"],
};

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ all?: string; ok?: string; error?: string }> }) {
  const sp = await searchParams;
  const leads = await prisma.quoteRequest.findMany({
    where: sp.all ? undefined : { status: { not: "ARCHIVED" } },
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { manufacturer: { select: { id: true, name: true, contactEmail: true } }, product: { select: { name: true } } },
  });

  return (
    <>
      <PageTitle title="Demandes des visiteurs">
        <Link href={sp.all ? "/admin/leads" : "/admin/leads?all=1"} className="text-sm underline">
          {sp.all ? "Masquer les archivées" : "Voir aussi les archivées"}
        </Link>
      </PageTitle>
      <Flash sp={sp} />
      {!mailEnabled() && (
        <p className="mb-6 rounded-2xl bg-amber-100 p-4 text-sm text-amber-900">
          Les e-mails ne partent pas encore automatiquement (clé <code>RESEND_API_KEY</code> absente). Répondez aux visiteurs ou transférez les demandes aux
          constructeurs avec le bouton « Écrire ».
        </p>
      )}
      <div className="space-y-3">
        {leads.length === 0 && <p className="card p-6 text-center text-movah-wine/60">Aucune demande pour l&apos;instant.</p>}
        {leads.map((l) => {
          const [label, style] = STATUS[l.status];
          return (
            <article key={l.id} className="card p-5 text-sm">
              <div className="flex flex-wrap items-center gap-3">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${style}`}>{label}</span>
                <span className="text-movah-wine/60">{fmtDate(l.createdAt)}</span>
                <span className="rounded-full bg-movah-rose px-2 py-0.5 text-xs font-bold">{l.type === "ad" ? "Publicité" : "Devis / documentation"}</span>
                <span className="ml-auto font-bold">
                  → {l.manufacturer ? <Link href={`/admin/makers/${l.manufacturer.id}`} className="hover:underline">{l.manufacturer.name}</Link> : "MOVAH"}
                </span>
              </div>
              <div className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
                <p><strong>{l.fullName}</strong>{l.company && ` (${l.company})`}</p>
                <p>
                  <a href={`mailto:${l.email}`} className="underline">{l.email}</a>
                </p>
                <p>{l.phone ?? "—"}</p>
                <p>Lieu : {l.prefecture ?? "—"}</p>
                <p>Modèle : {l.product?.name ?? "—"}</p>
                <p>Budget : {l.budgetYen ? `${l.budgetYen.toLocaleString("ja-JP")} ¥` : "—"}</p>
                <p>Usage : {l.usage ?? "—"}</p>
                <p>Langue du visiteur : {l.locale ?? "ja"}</p>
              </div>
              {l.message && <p className="mt-3 rounded-xl bg-movah-cream p-3 whitespace-pre-wrap">{l.message}</p>}
              {l.emailError && <p className="mt-2 text-xs text-red-700">{l.emailError}</p>}
              <div className="mt-3 flex flex-wrap gap-3">
                <a
                  href={`mailto:${l.manufacturer?.contactEmail ?? ""}?subject=${encodeURIComponent(`【MOVAH】お問い合わせ：${l.fullName} 様`)}&body=${encodeURIComponent(
                    `お名前：${l.fullName}\nメール：${l.email}\n電話番号：${l.phone ?? "—"}\n\n${l.message ?? ""}`,
                  )}`}
                  className="btn-outline py-1.5! text-xs!"
                >
                  Écrire
                </a>
                {l.manufacturer && l.status !== "SENT" && (
                  <form action={resendLead}>
                    <input type="hidden" name="id" value={l.id} />
                    <button className="btn-primary py-1.5! text-xs!">Envoyer au constructeur</button>
                  </form>
                )}
                {l.status !== "ARCHIVED" && (
                  <form action={archiveLead}>
                    <input type="hidden" name="id" value={l.id} />
                    <button className="text-xs underline">Archiver</button>
                  </form>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
