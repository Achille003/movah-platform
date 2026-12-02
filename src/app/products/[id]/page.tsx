import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, ExternalLink, Mail } from "lucide-react";
import {
  categoryLabel,
  formatDims,
  formatYen,
  getManufacturer,
  getProduct,
  products,
  show,
  usageLabel,
} from "@/data/catalog";
import HouseVisual from "@/components/HouseVisual";
import CompareButton from "@/components/CompareButton";
import AdSlot from "@/components/AdSlot";
import ProductCard from "@/components/ProductCard";

export function generateStaticParams() {
  return products.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = getProduct((await params).id);
  return { title: p?.name ?? "製品" };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const p = getProduct((await params).id);
  if (!p) notFound();
  const maker = getManufacturer(p.manufacturerId)!;
  const related = products.filter((x) => x.id !== p.id && x.category === p.category).slice(0, 3);

  const specs: [string, string][] = [
    ["参考価格", `${formatYen(p.priceJpy)}（${p.priceNote}）`],
    ["カテゴリー", categoryLabel(p.category)],
    ["サイズ（長さ×幅×高さ）", formatDims(p)],
    ["面積", show(p.areaM2, " m²")],
    ["重量", show(p.weightKg, " kg")],
    ["シャーシ・構造", show(p.chassis)],
    ["素材", show(p.materials)],
    ["断熱", show(p.insulation)],
    ["間取り", show(p.layout)],
    ["定員", show(p.capacity)],
    ["カスタマイズ", show(p.customization)],
    ["保証", show(p.warranty ?? maker.warranty)],
    ["納品条件", show(p.delivery)],
    ["免許・牽引", show(p.license)],
    ["対応エリア", show(maker.serviceAreas)],
  ];

  return (
    <div className="container-movah py-10">
      <Link href="/products" className="mb-6 inline-flex items-center gap-1 text-sm font-bold hover:underline">
        <ArrowLeft className="size-4" /> 一覧に戻る
      </Link>

      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <HouseVisual category={p.category} color={maker.color} className="aspect-[4/3] rounded-3xl" />
          <p className="mt-2 text-xs text-movah-wine/50">※ イメージ図です。写真・動画はメーカーから提供され次第掲載します。</p>
        </div>

        <div>
          <div className="flex flex-wrap gap-2">
            {p.sponsored && <span className="rounded-full bg-movah-burgundy px-2.5 py-0.5 text-xs font-bold text-white">PR</span>}
            {p.isNew && <span className="rounded-full bg-movah-red px-2.5 py-0.5 text-xs font-bold">NEW</span>}
            <span className="rounded-full bg-movah-rose px-2.5 py-0.5 text-xs font-bold">{categoryLabel(p.category)}</span>
          </div>
          <Link href={`/manufacturers/${maker.id}`} className="mt-4 block font-bold text-movah-wine/60 hover:underline">
            {maker.name}
          </Link>
          <h1 className="mt-1 text-3xl font-black sm:text-4xl">{p.name}</h1>
          <p className="mt-4 text-4xl font-black">
            {formatYen(p.priceJpy)}
            <span className="ml-2 text-sm font-normal text-movah-wine/60">〜 {p.priceNote}</span>
          </p>

          <ul className="mt-6 space-y-2">
            {p.features.map((f) => (
              <li key={f} className="flex items-start gap-2">
                <Check className="mt-0.5 size-5 shrink-0 text-movah-wine" /> {f}
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap gap-2">
            {p.usages.map((u) => (
              <Link key={u} href={`/products?usage=${u}`} className="rounded-full border px-3 py-1 text-xs font-bold hover:bg-movah-rose">
                {usageLabel(u)}
              </Link>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/contact?product=${p.id}`} className="btn-primary">
              <Mail className="size-4" /> 見積もり・資料請求
            </Link>
            <CompareButton id={p.id} />
            <Link href={`/simulator?product=${p.id}`} className="btn-outline">
              総額をシミュレーション
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_300px]">
        <section>
          <h2 className="section-title">仕様・スペック</h2>
          <dl className="card mt-6 divide-y overflow-hidden">
            {specs.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[140px_1fr] sm:grid-cols-[220px_1fr]">
                <dt className="bg-movah-rose/50 p-4 text-sm font-bold">{k}</dt>
                <dd className={`p-4 text-sm ${v === "未登録" ? "text-movah-wine/40" : ""}`}>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-movah-wine/50">
            「未登録」の項目はメーカーから情報が提供されていません。
            出典：
            <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
              公開情報 <ExternalLink className="inline size-3" />
            </a>
          </p>
        </section>
        <aside className="space-y-6">
          <div className="card p-6">
            <p className="eyebrow">MANUFACTURER</p>
            <p className="mt-2 text-lg font-black">{maker.name}</p>
            <p className="mt-1 text-sm text-movah-wine/70">{maker.tagline}</p>
            <Link href={`/manufacturers/${maker.id}`} className="btn-outline mt-4 w-full py-2!">
              メーカー情報を見る
            </Link>
          </div>
          <AdSlot variant="side" />
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="section-title">同じカテゴリーのモデル</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <ProductCard key={r.id} product={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
