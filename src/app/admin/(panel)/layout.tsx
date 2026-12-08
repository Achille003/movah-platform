import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Wordmark } from "@/components/Logo";
import AdminNav from "../AdminNav";
import { logoutAction } from "../actions";

// Toutes les pages de l'admin : réservées aux e-mails de ADMIN_EMAILS, jamais en cache.
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [pendingMakers, pendingProducts, leads] = await Promise.all([
    prisma.manufacturer.count({ where: { status: "PENDING" } }),
    prisma.product.count({ where: { status: "PENDING" } }),
    prisma.quoteRequest.count({ where: { status: { in: ["NEW", "FAILED"] } } }),
  ]);
  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[240px_1fr]">
      <aside className="bg-movah-burgundy p-4 text-white lg:sticky lg:top-0 lg:h-screen lg:p-5">
        <div className="mb-4 flex items-center justify-between lg:mb-8 lg:block">
          <Link href="/admin" className="text-2xl">
            <Wordmark light />
          </Link>
          <p className="text-xs text-white/50 lg:mt-1">Admin</p>
        </div>
        <AdminNav pending={pendingMakers + pendingProducts} leads={leads} />
        <div className="mt-4 space-y-1 border-t border-white/10 pt-4 text-sm lg:mt-8">
          <p className="truncate px-3 text-xs text-white/50">{admin.email}</p>
          <Link href="/" target="_blank" className="flex items-center gap-2 rounded-xl px-3 py-2 text-white/80 hover:bg-white/10">
            <ExternalLink className="size-4" /> Voir le site
          </Link>
          <form action={logoutAction}>
            <button className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-white/80 hover:bg-white/10">
              <LogOut className="size-4" /> Déconnexion
            </button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 p-4 sm:p-8">{children}</main>
    </div>
  );
}
