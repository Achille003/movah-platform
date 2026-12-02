"use client";
import { useMemo, useState } from "react";
import { SlidersHorizontal, RotateCcw } from "lucide-react";
import { categories, manufacturers, products, usages, getManufacturer } from "@/data/catalog";
import ProductCard from "@/components/ProductCard";
import AdSlot from "@/components/AdSlot";

type Filters = {
  q: string;
  category: string;
  usage: string;
  maker: string;
  maxPrice: string;
  minArea: string;
  maxWeight: string;
  insulated: boolean;
  noLicense: boolean;
  sort: string;
};

const empty: Filters = {
  q: "",
  category: "",
  usage: "",
  maker: "",
  maxPrice: "",
  minArea: "",
  maxWeight: "",
  insulated: false,
  noLicense: false,
  sort: "recommended",
};

export default function ProductExplorer({ initial }: { initial: Partial<Filters> }) {
  const [f, setF] = useState<Filters>({ ...empty, ...initial });
  const [showFilters, setShowFilters] = useState(false);
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => setF((prev) => ({ ...prev, [k]: v }));

  const results = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    const list = products.filter((p) => {
      const maker = getManufacturer(p.manufacturerId);
      if (q) {
        const hay = [p.name, maker?.name, p.materials, p.layout, ...p.features, ...p.usages.map((u) => usages.find((x) => x.id === u)?.label)]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (f.category && p.category !== f.category) return false;
      if (f.usage && !p.usages.includes(f.usage as never)) return false;
      if (f.maker && p.manufacturerId !== f.maker) return false;
      if (f.maxPrice && (p.priceJpy == null || p.priceJpy > Number(f.maxPrice) * 10_000)) return false;
      if (f.minArea && (p.areaM2 == null || p.areaM2 < Number(f.minArea))) return false;
      if (f.maxWeight && (p.weightKg == null || p.weightKg > Number(f.maxWeight))) return false;
      if (f.insulated && !p.insulation) return false;
      if (f.noLicense && !(p.license ?? "").match(/普通免許|軽自動車/)) return false;
      return true;
    });

    const byPrice = (a: number | null, b: number | null) => (a ?? Infinity) - (b ?? Infinity);
    list.sort((a, b) => {
      switch (f.sort) {
        case "price-asc":
          return byPrice(a.priceJpy, b.priceJpy);
        case "price-desc":
          return byPrice(b.priceJpy, a.priceJpy);
        case "area-desc":
          return (b.areaM2 ?? 0) - (a.areaM2 ?? 0);
        default:
          // Les contenus sponsorisés remontent, mais restent marqués « PR ».
          return Number(b.sponsored) - Number(a.sponsored) || Number(b.popular) - Number(a.popular);
      }
    });
    return list;
  }, [f]);

  return (
    <div className="container-movah grid gap-8 py-10 lg:grid-cols-[280px_1fr]">
      <aside>
        <button onClick={() => setShowFilters((v) => !v)} className="btn-outline mb-4 w-full lg:hidden">
          <SlidersHorizontal className="size-4" /> 絞り込み
        </button>
        <div className={`card space-y-5 p-5 lg:sticky lg:top-24 ${showFilters ? "" : "hidden lg:block"}`}>
          <div>
            <label className="label">キーワード</label>
            <input className="input" value={f.q} onChange={(e) => set("q", e.target.value)} placeholder="例：ペット、無垢材" />
          </div>
          <div>
            <label className="label">カテゴリー</label>
            <select className="input" value={f.category} onChange={(e) => set("category", e.target.value)}>
              <option value="">すべて</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">用途</label>
            <select className="input" value={f.usage} onChange={(e) => set("usage", e.target.value)}>
              <option value="">すべて</option>
              {usages.map((u) => (
                <option key={u.id} value={u.id}>{u.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">メーカー</label>
            <select className="input" value={f.maker} onChange={(e) => set("maker", e.target.value)}>
              <option value="">すべて</option>
              {manufacturers.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">予算上限（万円）</label>
            <input className="input" type="number" min={0} value={f.maxPrice} onChange={(e) => set("maxPrice", e.target.value)} placeholder="例：500" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">面積（m²以上）</label>
              <input className="input" type="number" min={0} value={f.minArea} onChange={(e) => set("minArea", e.target.value)} />
            </div>
            <div>
              <label className="label">重量（kg以下）</label>
              <input className="input" type="number" min={0} value={f.maxWeight} onChange={(e) => set("maxWeight", e.target.value)} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm font-bold">
            <input type="checkbox" checked={f.insulated} onChange={(e) => set("insulated", e.target.checked)} className="size-4 accent-movah-burgundy" />
            断熱仕様あり
          </label>
          <label className="flex items-center gap-2 text-sm font-bold">
            <input type="checkbox" checked={f.noLicense} onChange={(e) => set("noLicense", e.target.checked)} className="size-4 accent-movah-burgundy" />
            牽引免許不要
          </label>
          <button onClick={() => setF(empty)} className="flex items-center gap-1 text-sm underline">
            <RotateCcw className="size-3.5" /> 条件をリセット
          </button>
        </div>
        <AdSlot variant="side" className="mt-6 hidden lg:block" />
      </aside>

      <div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="font-bold">
            <span className="text-2xl font-black">{results.length}</span> 件のモデル
          </p>
          <select className="input !w-auto" value={f.sort} onChange={(e) => set("sort", e.target.value)}>
            <option value="recommended">おすすめ順</option>
            <option value="price-asc">価格の安い順</option>
            <option value="price-desc">価格の高い順</option>
            <option value="area-desc">面積の広い順</option>
          </select>
        </div>
        {results.length === 0 ? (
          <div className="card p-10 text-center">
            <p className="font-bold">条件に合うモデルが見つかりませんでした。</p>
            <p className="mt-1 text-sm text-movah-wine/60">条件を変更するか、リセットしてください。</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
        <p className="mt-8 text-xs text-movah-wine/50">
          「PR」表示はスポンサー掲載です。掲載価格は公開情報に基づく参考価格で、輸送・設置費などは含まれない場合があります。
        </p>
      </div>
    </div>
  );
}
