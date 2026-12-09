"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useCatalog } from "@/components/CatalogProvider";
import { useI18n } from "@/i18n/I18nProvider";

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

export default function Simulator({ initialProduct }: { initialProduct: string }) {
  const { t, td, price, priceFull: yen, budgetFactor } = useI18n();
  const unit = t("common.budgetUnit");
  const { products, getManufacturer } = useCatalog();
  const [productId, setProductId] = useState(initialProduct);
  const [customPrice, setCustomPrice] = useState("");
  const [distance, setDistance] = useState("100");
  const [install, setInstall] = useState<keyof typeof RATES.installation>("simple");
  const [utilities, setUtilities] = useState({ water: true, electricity: true, sewage: false, gas: false });
  const [other, setOther] = useState("0");

  const product = products.find((p) => p.id === productId);
  const basePrice = product?.priceJpy ?? (Number(customPrice) || 0) * budgetFactor;

  const lines = useMemo(() => {
    const km = Math.max(0, Number(distance) || 0);
    return [
      { label: t("simulator.basePrice"), value: basePrice },
      { label: t("simulator.transport", { km }), value: km > 0 ? RATES.transportBase + km * RATES.transportPerKm : 0 },
      { label: t("simulator.installCost"), value: RATES.installation[install] },
      { label: t("simulator.water"), value: utilities.water ? RATES.water : 0 },
      { label: t("simulator.electricity"), value: utilities.electricity ? RATES.electricity : 0 },
      { label: t("simulator.sewage"), value: utilities.sewage ? RATES.sewage : 0 },
      { label: t("simulator.gas"), value: utilities.gas ? RATES.gas : 0 },
      { label: t("simulator.otherCost"), value: (Number(other) || 0) * budgetFactor },
    ];
  }, [basePrice, distance, install, utilities, other, t, budgetFactor]);

  const total = lines.reduce((s, l) => s + l.value, 0);
  const extra = total - basePrice;
  const budgetMatches = products
    .filter((p) => p.priceJpy != null && p.priceJpy + extra <= total && p.id !== productId)
    .slice(0, 4);

  return (
    <div className="container-movah grid gap-8 py-10 grid-cols-1 lg:grid-cols-[1fr_420px]">
      <div className="card space-y-6 p-6 sm:p-8">
        <div>
          <label className="label">{t("simulator.model")}</label>
          <select className="input" value={productId} onChange={(e) => setProductId(e.target.value)}>
            <option value="">{t("simulator.custom")}</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {td(getManufacturer(p.manufacturerId)?.name ?? "")}｜{td(p.name)}（{price(p.priceJpy)}）
              </option>
            ))}
          </select>
        </div>
        {!product && (
          <div>
            <label className="label">{t("simulator.basePriceInput", { unit })}</label>
            <input className="input" type="number" min={0} value={customPrice} onChange={(e) => setCustomPrice(e.target.value)} placeholder={budgetFactor === 1 ? "5000000" : "500"} />
          </div>
        )}
        <div>
          <label className="label">{t("simulator.distance", { km: distance })}</label>
          <input type="range" min={0} max={1500} step={10} value={distance} onChange={(e) => setDistance(e.target.value)} className="w-full accent-movah-burgundy" />
        </div>
        <div>
          <p className="label">{t("simulator.install")}</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {(
              [
                ["none", "simulator.installNone"],
                ["simple", "simulator.installSimple"],
                ["foundation", "simulator.installFoundation"],
              ] as const
            ).map(([k, l]) => (
              <button
                key={k}
                onClick={() => setInstall(k)}
                className={`rounded-xl border-2 p-3 text-sm font-bold ${install === k ? "border-movah-burgundy bg-movah-rose" : ""}`}
              >
                {t(l)}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="label">{t("simulator.utilities")}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(
              [
                ["water", "simulator.water"],
                ["electricity", "simulator.electricity"],
                ["sewage", "simulator.sewage"],
                ["gas", "simulator.gas"],
              ] as const
            ).map(([k, l]) => (
              <label key={k} className={`flex cursor-pointer items-center gap-2 rounded-xl border-2 p-3 text-sm font-bold ${utilities[k] ? "border-movah-burgundy bg-movah-rose" : ""}`}>
                <input
                  type="checkbox"
                  checked={utilities[k]}
                  onChange={(e) => setUtilities({ ...utilities, [k]: e.target.checked })}
                  className="accent-movah-burgundy"
                />
                {t(l)}
              </label>
            ))}
          </div>
        </div>
        <div>
          <label className="label">{t("simulator.other", { unit })}</label>
          <input className="input" type="number" min={0} value={other} onChange={(e) => setOther(e.target.value)} />
          <p className="mt-1 text-xs text-movah-wine/50">{t("simulator.otherHint")}</p>
        </div>
      </div>

      <aside className="space-y-6 lg:sticky lg:top-24 lg:h-fit">
        <div className="overflow-hidden rounded-3xl bg-movah-burgundy text-white shadow-xl">
          <div className="p-6">
            <p className="text-sm text-white/70">{t("simulator.total")}</p>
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
            {t("simulator.disclaimer")}
          </p>
        </div>
        <Link href={product ? `/contact?product=${product.id}` : "/contact"} className="btn-primary w-full">
          {t("simulator.cta")}
        </Link>
        {budgetMatches.length > 0 && (
          <div className="card p-6">
            <p className="font-black">{t("simulator.sameBudget")}</p>
            <ul className="mt-3 space-y-2 text-sm">
              {budgetMatches.map((p) => (
                <li key={p.id}>
                  <Link href={`/products/${p.id}`} className="flex justify-between gap-2 hover:underline">
                    <span>{td(p.name)}</span>
                    <span className="font-bold">{price(p.priceJpy)}</span>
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
