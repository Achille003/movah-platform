"use client";
import Link from "next/link";
import { ArrowLeft, Check, ExternalLink, FileText, Mail } from "lucide-react";
import { formatDims } from "@/data/catalog";
import { useCatalog } from "@/components/CatalogProvider";
import HouseVisual from "@/components/HouseVisual";
import Gallery from "@/components/Gallery";
import CompareButton from "@/components/CompareButton";
import AdSlot from "@/components/AdSlot";
import ProductCard from "@/components/ProductCard";
import { useI18n } from "@/i18n/I18nProvider";

export default function ProductDetail({ id }: { id: string }) {
  const { t, td, show, price, na } = useI18n();
  const { products, getProduct, getManufacturer } = useCatalog();
  const p = getProduct(id)!;
  const maker = getManufacturer(p.manufacturerId)!;
  const related = products.filter((x) => x.id !== p.id && x.category === p.category).slice(0, 3);

  const specs: [string, string][] = [
    [t("product.price"), `${price(p.priceJpy)}（${td(p.priceNote)}）`],
    [t("product.category"), t(`categories.${p.category}`)],
    [t("product.size"), formatDims(p) ?? na],
    [t("common.area"), show(p.areaM2, " m²")],
    [t("product.weight"), show(p.weightKg, " kg")],
    [t("product.chassis"), show(p.chassis)],
    [t("product.materials"), show(p.materials)],
    [t("product.insulation"), show(p.insulation)],
    [t("product.layout"), show(p.layout)],
    [t("common.capacity"), show(p.capacity)],
    [t("product.customization"), show(p.customization)],
    [t("product.warranty"), show(p.warranty ?? maker.warranty)],
    [t("product.delivery"), show(p.delivery)],
    [t("product.license"), show(p.license)],
    [t("product.serviceAreas"), show(maker.serviceAreas)],
  ];
  // Spécificités trailer house : affichées seulement si le constructeur les a fournies.
  const extra: [string, string | null | undefined][] = [
    [t("product.registration"), p.registration],
    [t("product.utilities"), p.utilities],
    [t("product.installation"), p.installation],
  ];
  for (const [k, v] of extra) if (v) specs.push([k, td(v)]);

  return (
    <div className="container-movah py-10">
      <Link href="/products" className="mb-6 inline-flex items-center gap-1 text-sm font-bold hover:underline">
        <ArrowLeft className="size-4" /> {t("common.back")}
      </Link>

      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          {p.images?.length ? (
            <Gallery images={p.images} alt={td(p.name)} />
          ) : (
            <>
              <HouseVisual category={p.category} color={maker.color} className="aspect-[4/3] rounded-3xl" />
              <p className="mt-2 text-xs text-movah-wine/50">{t("common.imageNote")}</p>
            </>
          )}
          {p.floorPlanUrl && (
            <a href={p.floorPlanUrl} target="_blank" rel="noopener noreferrer" className="btn-outline mt-4 py-2!">
              <FileText className="size-4" /> {t("product.floorPlan")}
            </a>
          )}
        </div>

        <div>
          <div className="flex flex-wrap gap-2">
            {p.sponsored && <span className="rounded-full bg-movah-burgundy px-2.5 py-0.5 text-xs font-bold text-white">PR</span>}
            {p.isNew && <span className="rounded-full bg-movah-red px-2.5 py-0.5 text-xs font-bold text-white">NEW</span>}
            <span className="rounded-full bg-movah-rose px-2.5 py-0.5 text-xs font-bold">{t(`categories.${p.category}`)}</span>
          </div>
          <Link href={`/manufacturers/${maker.id}`} className="mt-4 block font-bold text-movah-wine/60 hover:underline">
            {td(maker.name)}
          </Link>
          <h1 className="mt-1 text-3xl font-black sm:text-4xl">{td(p.name)}</h1>
          <p className="mt-4 text-4xl font-black">
            {price(p.priceJpy)}
            <span className="ml-2 text-sm font-normal text-movah-wine/60">〜 {td(p.priceNote)}</span>
          </p>

          <ul className="mt-6 space-y-2">
            {p.features.map((f) => (
              <li key={f} className="flex items-start gap-2">
                <Check className="mt-0.5 size-5 shrink-0 text-movah-wine" /> {td(f)}
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap gap-2">
            {p.usages.map((u) => (
              <Link key={u} href={`/products?usage=${u}`} className="rounded-full border px-3 py-1 text-xs font-bold hover:bg-movah-rose">
                {t(`usages.${u}`)}
              </Link>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/contact?product=${p.id}`} className="btn-primary">
              <Mail className="size-4" /> {t("common.requestQuote")}
            </Link>
            <CompareButton id={p.id} />
            <Link href={`/simulator?product=${p.id}`} className="btn-outline">
              {t("product.simulate")}
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-14 grid gap-10 grid-cols-1 lg:grid-cols-[1fr_300px]">
        <section>
          <h2 className="section-title">{t("product.specs")}</h2>
          <dl className="card mt-6 divide-y overflow-hidden">
            {specs.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[140px_1fr] sm:grid-cols-[220px_1fr]">
                <dt className="bg-movah-rose/50 p-4 text-sm font-bold">{k}</dt>
                <dd className={`p-4 text-sm ${v === na ? "text-movah-wine/40" : ""}`}>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-movah-wine/50">
            {t("product.naNote", { na })}{" "}
            {p.sourceUrl && (
              <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
                {t("product.source")} <ExternalLink className="inline size-3" />
              </a>
            )}
          </p>
        </section>
        <aside className="space-y-6">
          <div className="card p-6">
            <p className="eyebrow">MANUFACTURER</p>
            <p className="mt-2 text-lg font-black">{td(maker.name)}</p>
            <p className="mt-1 text-sm text-movah-wine/70">{td(maker.tagline)}</p>
            <Link href={`/manufacturers/${maker.id}`} className="btn-outline mt-4 w-full py-2!">
              {t("product.seeMaker")}
            </Link>
          </div>
          <AdSlot variant="side" />
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="section-title">{t("product.related")}</h2>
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
