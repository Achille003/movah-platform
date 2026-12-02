import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { manufacturers, productsOf } from "@/data/catalog";
import AdSlot from "@/components/AdSlot";

export const metadata: Metadata = { title: "メーカー一覧" };

export default function ManufacturersPage() {
  const list = [...manufacturers].sort((a, b) => Number(b.sponsored) - Number(a.sponsored));
  return (
    <>
      <section className="bg-movah-burgundy py-12 text-white">
        <div className="container-movah">
          <p className="eyebrow !text-movah-red">MANUFACTURERS</p>
          <h1 className="mt-2 text-3xl font-black sm:text-4xl">メーカー・販売会社一覧</h1>
          <p className="mt-2 text-white/70">各社の得意分野・強み・対応エリアを確認できます。</p>
        </div>
      </section>
      <div className="container-movah py-10">
        <div className="grid gap-6 md:grid-cols-2">
          {list.map((m) => (
            <Link
              key={m.id}
              href={`/manufacturers/${m.id}`}
              className={`card group flex gap-5 p-6 transition hover:shadow-lg ${m.sponsored ? "ring-2 ring-movah-red" : ""}`}
            >
              <span
                className="grid size-16 shrink-0 place-items-center rounded-2xl text-2xl font-black text-white"
                style={{ background: m.color }}
              >
                {m.name.slice(0, 1)}
              </span>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-black group-hover:underline">{m.name}</h2>
                  {m.sponsored && (
                    <span className="rounded-full bg-movah-burgundy px-2 py-0.5 text-[10px] font-bold text-white">PR</span>
                  )}
                </div>
                <p className="text-sm text-movah-wine/70">{m.tagline}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {m.specialties.map((s) => (
                    <span key={s} className="rounded-full bg-movah-rose px-2.5 py-0.5 text-xs font-bold">
                      {s}
                    </span>
                  ))}
                </div>
                <p className="mt-3 flex items-center gap-1 text-sm font-bold">
                  掲載モデル {productsOf(m.id).length}件 <ArrowRight className="size-4" />
                </p>
              </div>
            </Link>
          ))}
        </div>
        <AdSlot className="mt-10" />
      </div>
    </>
  );
}
