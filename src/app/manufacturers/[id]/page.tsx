import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Globe, Mail, MapPin, Phone } from "lucide-react";
import { getManufacturer, manufacturers, productsOf, show } from "@/data/catalog";
import ProductCard from "@/components/ProductCard";

export function generateStaticParams() {
  return manufacturers.map((m) => ({ id: m.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const m = getManufacturer((await params).id);
  return { title: m?.name ?? "メーカー" };
}

export default async function ManufacturerPage({ params }: { params: Promise<{ id: string }> }) {
  const m = getManufacturer((await params).id);
  if (!m) notFound();
  const items = productsOf(m.id);

  const info: [string, string][] = [
    ["対応エリア", show(m.serviceAreas)],
    ["保証", show(m.warranty)],
    ["アフターサービス", show(m.afterSales)],
    ["製作期間", show(m.leadTime)],
    ["実績・導入事例", show(m.references)],
  ];

  return (
    <>
      <section className="bg-movah-burgundy py-12 text-white">
        <div className="container-movah">
          <Link href="/manufacturers" className="mb-6 inline-flex items-center gap-1 text-sm font-bold text-white/70 hover:text-white">
            <ArrowLeft className="size-4" /> メーカー一覧
          </Link>
          <div className="flex items-center gap-5">
            <span
              className="grid size-20 shrink-0 place-items-center rounded-3xl border-4 border-white/20 text-3xl font-black"
              style={{ background: m.color }}
            >
              {m.name.slice(0, 1)}
            </span>
            <div>
              <h1 className="text-3xl font-black sm:text-4xl">
                {m.name}
                {m.sponsored && <span className="ml-3 rounded-full bg-movah-red px-2 py-0.5 align-middle text-xs text-movah-burgundy">PR</span>}
              </h1>
              <p className="mt-1 text-white/70">{m.tagline}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="container-movah grid gap-10 py-10 lg:grid-cols-[1fr_340px]">
        <div>
          <h2 className="section-title">会社紹介</h2>
          <p className="mt-4 leading-relaxed text-movah-wine/80">{m.description}</p>

          <h3 className="mt-10 text-xl font-black">強み・特徴</h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {m.strengths.map((s) => (
              <li key={s} className="card flex items-start gap-2 p-4 font-bold">
                <Check className="mt-0.5 size-5 shrink-0" /> {s}
              </li>
            ))}
          </ul>

          <h3 className="mt-10 text-xl font-black">サービス情報</h3>
          <dl className="card mt-4 divide-y overflow-hidden">
            {info.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[140px_1fr] sm:grid-cols-[200px_1fr]">
                <dt className="bg-movah-rose/50 p-4 text-sm font-bold">{k}</dt>
                <dd className={`p-4 text-sm ${v === "未登録" ? "text-movah-wine/40" : ""}`}>{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <aside className="card h-fit space-y-4 p-6 lg:sticky lg:top-24">
          <p className="eyebrow">CONTACT</p>
          <p className="flex items-start gap-2 text-sm">
            <MapPin className="size-4 shrink-0" /> {show(m.address)}
          </p>
          <p className="flex items-start gap-2 text-sm">
            <Phone className="size-4 shrink-0" />
            {m.phone ? <a href={`tel:${m.phone}`} className="underline">{m.phone}</a> : "未登録"}
          </p>
          <p className="flex items-start gap-2 text-sm">
            <Globe className="size-4 shrink-0" />
            {m.website ? (
              <a href={m.website} target="_blank" rel="noopener noreferrer" className="break-all underline">
                公式サイト
              </a>
            ) : (
              "未登録"
            )}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {m.specialties.map((s) => (
              <span key={s} className="rounded-full bg-movah-rose px-2.5 py-0.5 text-xs font-bold">
                {s}
              </span>
            ))}
          </div>
          <Link href={`/contact?maker=${m.id}`} className="btn-primary w-full">
            <Mail className="size-4" /> このメーカーに問い合わせ
          </Link>
        </aside>
      </div>

      <section className="container-movah">
        <h2 className="section-title">取扱いモデル（{items.length}）</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </>
  );
}
