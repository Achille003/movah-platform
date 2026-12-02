import Link from "next/link";
import { Megaphone } from "lucide-react";

// Emplacement publicitaire (spec 3.6). Étiquette « 広告 » obligatoire pour distinguer
// les contenus sponsorisés. À brancher plus tard sur la table Advertisement.
export default function AdSlot({
  variant = "banner",
  className = "",
}: {
  variant?: "banner" | "side";
  className?: string;
}) {
  return (
    <aside
      className={`relative overflow-hidden rounded-2xl border-2 border-dashed border-movah-red bg-white ${
        variant === "side" ? "p-6 text-center" : "flex flex-col items-center gap-4 p-6 sm:flex-row sm:justify-between"
      } ${className}`}
    >
      <span className="absolute top-2 right-3 text-[10px] font-bold text-movah-wine/50">広告</span>
      <div className={`flex items-center gap-3 ${variant === "side" ? "flex-col" : ""}`}>
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-movah-rose">
          <Megaphone className="size-6" />
        </span>
        <div>
          <p className="font-black">広告掲載パートナー募集中</p>
          <p className="text-sm text-movah-wine/70">メーカー・販売店・関連サービスの皆さまへ</p>
        </div>
      </div>
      <Link href="/contact?type=ad" className={`btn-primary !py-2 ${variant === "side" ? "mt-4" : ""}`}>
        掲載について
      </Link>
    </aside>
  );
}
