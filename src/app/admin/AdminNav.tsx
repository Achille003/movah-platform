"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Building2, Inbox, Receipt, UserCog } from "lucide-react";

const items = [
  { href: "/admin", label: "Tableau de bord", icon: BarChart3 },
  { href: "/admin/makers", label: "Constructeurs", icon: Building2, badge: "pending" },
  { href: "/admin/leads", label: "Demandes", icon: Inbox, badge: "leads" },
  { href: "/admin/billing", label: "Facturation", icon: Receipt },
  { href: "/admin/account", label: "Mon compte", icon: UserCog },
] as const;

export default function AdminNav({ pending, leads }: { pending: number; leads: number }) {
  const path = usePathname();
  const counts = { pending, leads };
  return (
    <nav className="flex gap-1 overflow-x-auto lg:flex-col">
      {items.map((it) => {
        const active = it.href === "/admin" ? path === "/admin" : path.startsWith(it.href);
        const n = "badge" in it ? counts[it.badge] : 0;
        return (
          <Link
            key={it.href}
            href={it.href}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold whitespace-nowrap ${
              active ? "bg-white text-movah-burgundy" : "text-white/80 hover:bg-white/10"
            }`}
          >
            <it.icon className="size-4" /> {it.label}
            {n > 0 && <span className="ml-auto rounded-full bg-movah-red px-1.5 text-xs text-white">{n}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
