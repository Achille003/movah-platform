"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Building2, Inbox, Receipt, UserCog } from "lucide-react";

const items = [
  { href: "/admin", key: "dashboard", icon: BarChart3 },
  { href: "/admin/makers", key: "makers", icon: Building2, badge: "pending" },
  { href: "/admin/leads", key: "leads", icon: Inbox, badge: "leads" },
  { href: "/admin/billing", key: "billing", icon: Receipt },
  { href: "/admin/account", key: "account", icon: UserCog },
] as const;

type Labels = Record<(typeof items)[number]["key"], string>;

export default function AdminNav({ pending, leads, labels }: { pending: number; leads: number; labels: Labels }) {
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
            <it.icon className="size-4" /> {labels[it.key]}
            {n > 0 && <span className="ml-auto rounded-full bg-movah-red px-1.5 text-xs text-white">{n}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
