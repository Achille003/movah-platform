"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { products, getManufacturer, formatYen } from "@/data/catalog";

// Hypothèses de calcul (à ajuster par l'équipe MOVAH). Ce sont des ordres de grandeur, pas des devis.
const RATES = {
  transportBase: 100_000, // 基本料金
  transportPerKm: 1_000, // 1kmあたり
  installation: { none: 0, simple: 150_000, foundation: 500_000 },
  water: 300_000,
  electricity: 200_000,
  sewage: 500_000,
  gas: 100_000,
};

const yen = (v: number) => `${Math.round(v).toLocaleString("ja-JP")}円`;

export default function Simulator({ initialProduct }: { initialProduct: string }) {
  const [productId, setProductId] = useState(initialProduct);
  const [customPrice, setCustomPrice] = useState("");
  const [distance, setDistance] = useState("100");
  const [install, setInstall] = useState<keyof typeof RATES.installation>("simple");
  const [utilities, setUtilities] = useState({ water: true, electricity: true, sewage: false, gas: false });
  const [other, setOther] = useState("0");

  const product = products.find((p) => p.id === productId);
  const basePrice = product?.priceJpy ?? (Number(customPrice) || 0) * 10_000;

  const lines = useMemo(() => {
    const km = Math.max(0, Number(distance) || 0);
    return [
      { label: "本体価格", value: basePrice },
      { label: `輸送費（${km}km）`, value: km > 0 ? RATES.transportBase + km * RATES.transportPerKm : 0 },
      { label: "設置費", value: RATES.installation[install] },
      { label: "給水接続", value: utilities.water ? RATES.water : 0 },
      { label: "電気接続", value: utilities.electricity ? RATES.electricity : 0 },
      { label: "排水・浄化槽", value: utilities.sewage ? RATES.sewage : 0 },
      { label: "ガス", value: utilities.gas ? RATES.gas : 0 },
      { label: "その他費用", value: (Number(other) || 0) * 10_000 },
    ];
  }, [basePrice, distance, install, utilities, other]);

  const total = lines.reduce((s, l) => s + l.value, 0);
  const extra = total - basePrice;
  const budgetMatches = products
    .filter((p) => p.priceJpy != null && p.priceJpy + extra <= total && p.id !== productId)
    .slice(0, 4);

  return (
    <div className="container-movah grid gap-8 py-10 lg:grid-cols-[1fr_420px]">
      <div className="card space-y-6 p-6 sm:p-8">
        <div>
          <label className="label">モデルを選ぶ</label>
          <select className="input" value={productId} onChange={(e) => setProductId(e.target.value)}>
            <option value="">価格を直接入力する</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {getManufacturer(p.manufacturerId)?.name}｜{p.name}（{formatYen(p.priceJpy)}）
              </option>
            ))}
          </select>
        </div>
        {!product && (
          <div>
            <label className="label">本体価格（万円）</label>
            <input className="input" type="number" min={0} value={customPrice} onChange={(e) => setCustomPrice(e.target.value)} placeholder="例：500" />
          </div>
        )}
        <div>
          <label className="label">輸送距離（km）：{distance}km</label>
          <input type="range" min={0} max={1500} step={10} value={distance} onChange={(e) => setDistance(e.target.value)} className="w-full accent-movah-burgundy" />
        </div>
        <div>
          <p className="label">設置方法</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {(
              [
                ["none", "設置なし"],
                ["simple", "簡易設置（ジャッキ等）"],
                ["foundation", "基礎工事あり"],
              ] as const
            ).map(([k, l]) => (
              <button
                key={k}
                onClick={() => setInstall(k)}
                className={`rounded-xl border-2 p-3 text-sm font-bold ${install === k ? "border-movah-burgundy bg-movah-rose" : ""}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="label">ライフライン接続</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(
              [
                ["water", "給水"],
                ["electricity", "電気"],
                ["sewage", "排水・浄化槽"],
                ["gas", "ガス"],
              ] as const
            ).map(([k, l]) => (
              <label key={k} className={`flex cursor-pointer items-center gap-2 rounded-xl border-2 p-3 text-sm font-bold ${utilities[k] ? "border-movah-burgundy bg-movah-rose" : ""}`}>
                <input
                  type="checkbox"
                  checked={utilities[k]}
                  onChange={(e) => setUtilities({ ...utilities, [k]: e.target.checked })}
                  className="accent-movah-burgundy"
                />
                {l}
              </label>
            ))}
          </div>
        </div>
        <div>
          <label className="label">その他費用（万円）</label>
          <input className="input" type="number" min={0} value={other} onChange={(e) => setOther(e.target.value)} />
          <p className="mt-1 text-xs text-movah-wine/50">登録費用、家具、デッキ、土地関連費用など</p>
        </div>
      </div>

      <aside className="space-y-6 lg:sticky lg:top-24 lg:h-fit">
        <div className="overflow-hidden rounded-3xl bg-movah-burgundy text-white shadow-xl">
          <div className="p-6">
            <p className="text-sm text-white/70">総額の目安</p>
            <p className="mt-1 text-4xl font-black text-movah-red">{yen(total)}</p>
          </div>
          <ul className="divide-y divide-white/10 bg-white/5 px-6 text-sm">
            {lines.map((l) => (
              <li key={l.label} className="flex justify-between py-2.5">
                <span className="text-white/80">{l.label}</span>
                <span className="font-bold">{yen(l.value)}</span>
              </li>
            ))}
          </ul>
          <p className="p-6 text-xs text-white/60">
            ※ 輸送・設置・接続費用はMOVAHの概算目安です。実際の金額は現地条件により大きく変わります。正確な金額はメーカーにお見積もりください。
          </p>
        </div>
        <Link href={product ? `/contact?product=${product.id}` : "/contact"} className="btn-primary w-full">
          この条件で見積もりを依頼
        </Link>
        {budgetMatches.length > 0 && (
          <div className="card p-6">
            <p className="font-black">同じ予算内で検討できるモデル</p>
            <ul className="mt-3 space-y-2 text-sm">
              {budgetMatches.map((p) => (
                <li key={p.id}>
                  <Link href={`/products/${p.id}`} className="flex justify-between gap-2 hover:underline">
                    <span>{p.name}</span>
                    <span className="font-bold">{formatYen(p.priceJpy)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
}
