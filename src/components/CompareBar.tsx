"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { useCompare, MAX_COMPARE } from "./CompareProvider";
import { useCatalog } from "@/components/CatalogProvider";
import { useI18n } from "@/i18n/I18nProvider";

export default function CompareBar() {
  const { ids, remove, clear } = useCompare();
  const pathname = usePathname();
  const { t, td } = useI18n();
  const { getProduct } = useCatalog();
  if (ids.length === 0 || pathname === "/compare") return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-white/95 shadow-[0_-8px_24px_rgba(39,0,0,0.08)] backdrop-blur">
      <div className="container-movah flex flex-wrap items-center gap-3 py-3">
        <span className="text-sm font-bold">
          {t("compareBar.list")} {ids.length}/{MAX_COMPARE}
        </span>
        <div className="flex flex-1 flex-wrap gap-2">
          {ids.map((id) => (
            <span key={id} className="flex items-center gap-1 rounded-full bg-movah-rose px-3 py-1 text-xs font-bold">
              {td(getProduct(id)?.name ?? id)}
              <button onClick={() => remove(id)} aria-label={t("common.remove")}>
                <X className="size-3.5" />
              </button>
            </span>
          ))}
        </div>
        <button onClick={clear} className="text-xs underline">
          {t("compareBar.clear")}
        </button>
        <Link
          href="/compare"
          className={`btn-primary py-2! ${ids.length < 2 ? "pointer-events-none opacity-40" : ""}`}
        >
          {t("compareBar.compare")}
        </Link>
      </div>
    </div>
  );
}
