"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { useCompare, MAX_COMPARE } from "./CompareProvider";
import { getProduct } from "@/data/catalog";

export default function CompareBar() {
  const { ids, remove, clear } = useCompare();
  const pathname = usePathname();
  if (ids.length === 0 || pathname === "/compare") return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-white/95 shadow-[0_-8px_24px_rgba(39,0,0,0.08)] backdrop-blur">
      <div className="container-movah flex flex-wrap items-center gap-3 py-3">
        <span className="text-sm font-bold">
          比較リスト {ids.length}/{MAX_COMPARE}
        </span>
        <div className="flex flex-1 flex-wrap gap-2">
          {ids.map((id) => (
            <span key={id} className="flex items-center gap-1 rounded-full bg-movah-rose px-3 py-1 text-xs font-bold">
              {getProduct(id)?.name ?? id}
              <button onClick={() => remove(id)} aria-label="外す">
                <X className="size-3.5" />
              </button>
            </span>
          ))}
        </div>
        <button onClick={clear} className="text-xs underline">
          クリア
        </button>
        <Link
          href="/compare"
          className={`btn-primary py-2! ${ids.length < 2 ? "pointer-events-none opacity-40" : ""}`}
        >
          比較する
        </Link>
      </div>
    </div>
  );
}
