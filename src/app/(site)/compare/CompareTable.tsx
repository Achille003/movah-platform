"use client";
import { Fragment, useState } from "react";
import Link from "next/link";
import { Plus, X, Trophy } from "lucide-react";
import { useCompare, MAX_COMPARE } from "@/components/CompareProvider";
import HouseVisual from "@/components/HouseVisual";
import { formatDims, type Manufacturer, type Product } from "@/data/catalog";
import { useCatalog } from "@/components/CatalogProvider";
import { useI18n, type I18n } from "@/i18n/I18nProvider";

type Row = {
  label: string; // clé de traduction
  value: (p: Product, m: Manufacturer, i: I18n) => string;
  // Pour surligner la meilleure valeur : "min" ou "max" sur une valeur numérique.
  best?: { dir: "min" | "max"; num: (p: Product) => number | null };
};

// Titres et libellés = clés de traduction.
const groups: { title: string; rows: Row[] }[] = [
  {
    title: "compare.gBasic",
    rows: [
      { label: "product.price", value: (p, _, i) => i.price(p.priceJpy), best: { dir: "min", num: (p) => p.priceJpy } },
      { label: "compare.priceNote", value: (p, _, i) => i.td(p.priceNote) },
      { label: "product.category", value: (p, _, i) => i.t(`categories.${p.category}`) },
      { label: "products.usage", value: (p, _, i) => p.usages.map((u) => i.t(`usages.${u}`)).join(" / ") },
    ],
  },
  {
    title: "compare.gSize",
    rows: [
      { label: "product.size", value: (p, _, i) => formatDims(p) ?? i.na },
      { label: "common.area", value: (p, _, i) => i.show(p.areaM2, " m²"), best: { dir: "max", num: (p) => p.areaM2 } },
      { label: "product.weight", value: (p, _, i) => i.show(p.weightKg, " kg"), best: { dir: "min", num: (p) => p.weightKg } },
      {
        label: "compare.pricePerM2",
        value: (p, _, i) => (p.priceJpy && p.areaM2 ? i.price(p.priceJpy / p.areaM2) : i.na),
        best: { dir: "min", num: (p) => (p.priceJpy && p.areaM2 ? p.priceJpy / p.areaM2 : null) },
      },
      { label: "product.chassis", value: (p, _, i) => i.show(p.chassis) },
      { label: "product.materials", value: (p, _, i) => i.show(p.materials) },
      { label: "product.insulation", value: (p, _, i) => i.show(p.insulation) },
      { label: "product.layout", value: (p, _, i) => i.show(p.layout) },
      { label: "common.capacity", value: (p, _, i) => i.show(p.capacity) },
      { label: "product.license", value: (p, _, i) => i.show(p.license) },
    ],
  },
  {
    title: "compare.gPurchase",
    rows: [
      { label: "product.customization", value: (p, _, i) => i.show(p.customization) },
      { label: "product.warranty", value: (p, m, i) => i.show(p.warranty ?? m.warranty) },
      { label: "product.delivery", value: (p, _, i) => i.show(p.delivery) },
      { label: "maker.leadTime", value: (_, m, i) => i.show(m.leadTime) },
    ],
  },
  {
    title: "compare.gMaker",
    rows: [
      { label: "products.maker", value: (_, m, i) => i.td(m.name) },
      { label: "compare.specialties", value: (_, m, i) => m.specialties.map(i.td).join(" / ") },
      { label: "maker.strengths", value: (_, m, i) => m.strengths.map(i.td).join(" / ") },
      { label: "product.serviceAreas", value: (_, m, i) => i.show(m.serviceAreas) },
      { label: "maker.afterSales", value: (_, m, i) => i.show(m.afterSales) },
    ],
  },
];

export default function CompareTable() {
  const { ids, toggle, remove, clear } = useCompare();
  const i18n = useI18n();
  const { products, getManufacturer } = useCatalog();
  const { t, td, na } = i18n;
  const [onlyDiff, setOnlyDiff] = useState(false);
  const selected = ids.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p);
  const candidates = products.filter((p) => !ids.includes(p.id));

  if (selected.length < 2) {
    return (
      <div className="container-movah py-12">
        <div className="card p-8 text-center">
          <p className="text-lg font-black">{t("compare.pick", { max: MAX_COMPARE })}</p>
          <p className="mt-1 text-sm text-movah-wine/60">{t("compare.selected", { count: selected.length })}</p>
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
          {t("compare.onlyDiff")}
        </label>
        <div className="flex items-center gap-4 text-sm">
          <span className="flex items-center gap-1">
            <Trophy className="size-4 text-amber-500" /> {t("compare.best")}
          </span>
          <button onClick={clear} className="underline">
            {t("compare.clearAll")}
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
                        aria-label={t("common.remove")}
                      >
                        <X className="size-4" />
                      </button>
                      <HouseVisual category={p.category} color={m.color} className="aspect-[16/10] rounded-xl" />
                    </div>
                    <p className="mt-3 text-xs font-bold text-movah-wine/60">{td(m.name)}</p>
                    <Link href={`/products/${p.id}`} className="font-black hover:underline">
                      {td(p.name)}
                    </Link>
                    {p.sponsored && (
                      <span className="ml-2 rounded-full bg-movah-burgundy px-1.5 text-[10px] font-bold text-white">PR</span>
                    )}
                    <Link href={`/contact?product=${p.id}`} className="btn-accent mt-3 w-full py-1.5! text-xs!">
                      {t("compare.requestQuote")}
                    </Link>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => {
              const rows = g.rows.filter((r) => {
                const vals = selected.map((p) => r.value(p, getManufacturer(p.manufacturerId)!, i18n));
                if (vals.every((v) => v === na)) return false;
                if (onlyDiff && new Set(vals).size <= 1) return false;
                return true;
              });
              if (rows.length === 0) return null;
              return (
                <Fragment key={g.title}>
                  <tr>
                    <th colSpan={cols + 1} className="bg-movah-burgundy px-4 py-2 text-left text-white">
                      {t(g.title)}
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
                        <th className="sticky left-0 z-10 bg-movah-rose p-4 text-left font-bold">{t(r.label)}</th>
                        {selected.map((p, i) => {
                          const v = r.value(p, getManufacturer(p.manufacturerId)!, i18n);
                          const isBest = bestIdx.includes(i);
                          return (
                            <td
                              key={p.id}
                              className={`border-l p-4 align-top ${v === na ? "text-movah-wine/35" : ""} ${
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
      <p className="mt-3 text-xs text-movah-wine/50">{t("compare.note", { na })}</p>

      {selected.length < MAX_COMPARE && <Picker candidates={candidates} onAdd={toggle} />}
    </div>
  );
}

function Picker({ candidates, onAdd }: { candidates: Product[]; onAdd: (id: string) => void }) {
  const { t, td, price } = useI18n();
  const { getManufacturer } = useCatalog();
  if (candidates.length === 0) return null;
  return (
    <section className="mt-10">
      <h2 className="text-xl font-black">{t("compare.add")}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {candidates.map((p) => (
          <button
            key={p.id}
            onClick={() => onAdd(p.id)}
            className="card flex items-center justify-between gap-3 p-4 text-left transition hover:border-movah-burgundy"
          >
            <span>
              <span className="block text-xs text-movah-wine/60">{td(getManufacturer(p.manufacturerId)?.name ?? "")}</span>
              <span className="font-bold">{td(p.name)}</span>
              <span className="block text-sm">{price(p.priceJpy)}</span>
            </span>
            <Plus className="size-5 shrink-0" />
          </button>
        ))}
      </div>
    </section>
  );
}
