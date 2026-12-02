"use client";
import { Fragment, useState } from "react";
import Link from "next/link";
import { Plus, X, Trophy } from "lucide-react";
import { useCompare, MAX_COMPARE } from "@/components/CompareProvider";
import HouseVisual from "@/components/HouseVisual";
import {
  NA,
  categoryLabel,
  formatDims,
  formatYen,
  getManufacturer,
  products,
  show,
  usageLabel,
  type Manufacturer,
  type Product,
} from "@/data/catalog";

type Row = {
  label: string;
  value: (p: Product, m: Manufacturer) => string;
  // Pour surligner la meilleure valeur : "min" ou "max" sur une valeur numérique.
  best?: { dir: "min" | "max"; num: (p: Product) => number | null };
};

const groups: { title: string; rows: Row[] }[] = [
  {
    title: "基本情報",
    rows: [
      { label: "参考価格", value: (p) => `${formatYen(p.priceJpy)}`, best: { dir: "min", num: (p) => p.priceJpy } },
      { label: "価格条件", value: (p) => p.priceNote },
      { label: "カテゴリー", value: (p) => categoryLabel(p.category) },
      { label: "用途", value: (p) => p.usages.map(usageLabel).join("・") },
    ],
  },
  {
    title: "サイズ・構造",
    rows: [
      { label: "サイズ", value: (p) => formatDims(p) },
      { label: "面積", value: (p) => show(p.areaM2, " m²"), best: { dir: "max", num: (p) => p.areaM2 } },
      { label: "重量", value: (p) => show(p.weightKg, " kg"), best: { dir: "min", num: (p) => p.weightKg } },
      {
        label: "m²あたり価格",
        value: (p) => (p.priceJpy && p.areaM2 ? formatYen(p.priceJpy / p.areaM2) : NA),
        best: { dir: "min", num: (p) => (p.priceJpy && p.areaM2 ? p.priceJpy / p.areaM2 : null) },
      },
      { label: "シャーシ・構造", value: (p) => show(p.chassis) },
      { label: "素材", value: (p) => show(p.materials) },
      { label: "断熱", value: (p) => show(p.insulation) },
      { label: "間取り", value: (p) => show(p.layout) },
      { label: "定員", value: (p) => show(p.capacity) },
      { label: "免許・牽引", value: (p) => show(p.license) },
    ],
  },
  {
    title: "購入・サポート",
    rows: [
      { label: "カスタマイズ", value: (p) => show(p.customization) },
      { label: "保証", value: (p, m) => show(p.warranty ?? m.warranty) },
      { label: "納品条件", value: (p) => show(p.delivery) },
      { label: "製作期間", value: (_, m) => show(m.leadTime) },
    ],
  },
  {
    title: "メーカーの強み",
    rows: [
      { label: "メーカー", value: (_, m) => m.name },
      { label: "得意分野", value: (_, m) => m.specialties.join("・") },
      { label: "強み・特徴", value: (_, m) => m.strengths.join(" / ") },
      { label: "対応エリア", value: (_, m) => show(m.serviceAreas) },
      { label: "アフターサービス", value: (_, m) => show(m.afterSales) },
    ],
  },
];

export default function CompareTable() {
  const { ids, toggle, remove, clear } = useCompare();
  const [onlyDiff, setOnlyDiff] = useState(false);
  const selected = ids.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p);
  const candidates = products.filter((p) => !ids.includes(p.id));

  if (selected.length < 2) {
    return (
      <div className="container-movah py-12">
        <div className="card p-8 text-center">
          <p className="text-lg font-black">比較するモデルを2件以上選んでください（最大{MAX_COMPARE}件）</p>
          <p className="mt-1 text-sm text-movah-wine/60">現在 {selected.length} 件選択中</p>
        </div>
        <Picker candidates={candidates} onAdd={toggle} />
      </div>
    );
  }

  const cols = selected.length;

  return (
    <div className="container-movah py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 font-bold">
          <input
            type="checkbox"
            checked={onlyDiff}
            onChange={(e) => setOnlyDiff(e.target.checked)}
            className="size-4 accent-movah-burgundy"
          />
          違いのある項目だけ表示
        </label>
        <div className="flex items-center gap-4 text-sm">
          <span className="flex items-center gap-1">
            <Trophy className="size-4 text-amber-500" /> = 最も有利な値
          </span>
          <button onClick={clear} className="underline">
            すべて外す
          </button>
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 w-44 bg-white p-4" />
              {selected.map((p) => {
                const m = getManufacturer(p.manufacturerId)!;
                return (
                  <th key={p.id} className="border-l p-4 text-left align-top font-normal">
                    <div className="relative">
                      <button
                        onClick={() => remove(p.id)}
                        className="absolute -top-1 -right-1 z-10 rounded-full bg-white p-1 shadow hover:bg-movah-rose"
                        aria-label="外す"
                      >
                        <X className="size-4" />
                      </button>
                      <HouseVisual category={p.category} color={m.color} className="aspect-[16/10] rounded-xl" />
                    </div>
                    <p className="mt-3 text-xs font-bold text-movah-wine/60">{m.name}</p>
                    <Link href={`/products/${p.id}`} className="font-black hover:underline">
                      {p.name}
                    </Link>
                    {p.sponsored && (
                      <span className="ml-2 rounded-full bg-movah-burgundy px-1.5 text-[10px] font-bold text-white">PR</span>
                    )}
                    <Link href={`/contact?product=${p.id}`} className="btn-accent mt-3 w-full py-1.5! text-xs!">
                      見積もり依頼
                    </Link>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => {
              const rows = g.rows.filter((r) => {
                const vals = selected.map((p) => r.value(p, getManufacturer(p.manufacturerId)!));
                if (vals.every((v) => v === NA)) return false;
                if (onlyDiff && new Set(vals).size <= 1) return false;
                return true;
              });
              if (rows.length === 0) return null;
              return (
                <Fragment key={g.title}>
                  <tr>
                    <th colSpan={cols + 1} className="bg-movah-burgundy px-4 py-2 text-left text-white">
                      {g.title}
                    </th>
                  </tr>
                  {rows.map((r) => {
                    let bestIdx: number[] = [];
                    if (r.best) {
                      const nums = selected.map((p) => r.best!.num(p));
                      const valid = nums.filter((n): n is number => n != null);
                      if (valid.length >= 2) {
                        const target = r.best.dir === "min" ? Math.min(...valid) : Math.max(...valid);
                        bestIdx = nums.flatMap((n, i) => (n === target ? [i] : []));
                      }
                    }
                    return (
                      <tr key={r.label} className="border-t">
                        <th className="sticky left-0 z-10 bg-movah-rose p-4 text-left font-bold">{r.label}</th>
                        {selected.map((p, i) => {
                          const v = r.value(p, getManufacturer(p.manufacturerId)!);
                          const isBest = bestIdx.includes(i);
                          return (
                            <td
                              key={p.id}
                              className={`border-l p-4 align-top ${v === NA ? "text-movah-wine/35" : ""} ${
                                isBest ? "bg-amber-50 font-bold" : ""
                              }`}
                            >
                              {isBest && <Trophy className="mr-1 inline size-4 text-amber-500" />}
                              {v}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-movah-wine/50">「未登録」はメーカーから情報が提供されていない項目です。すべて未登録の項目は非表示にしています。</p>

      {selected.length < MAX_COMPARE && <Picker candidates={candidates} onAdd={toggle} />}
    </div>
  );
}

function Picker({ candidates, onAdd }: { candidates: Product[]; onAdd: (id: string) => void }) {
  if (candidates.length === 0) return null;
  return (
    <section className="mt-10">
      <h2 className="text-xl font-black">比較に追加する</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {candidates.map((p) => (
          <button
            key={p.id}
            onClick={() => onAdd(p.id)}
            className="card flex items-center justify-between gap-3 p-4 text-left transition hover:border-movah-burgundy"
          >
            <span>
              <span className="block text-xs text-movah-wine/60">{getManufacturer(p.manufacturerId)?.name}</span>
              <span className="font-bold">{p.name}</span>
              <span className="block text-sm">{formatYen(p.priceJpy)}</span>
            </span>
            <Plus className="size-5 shrink-0" />
          </button>
        ))}
      </div>
    </section>
  );
}
