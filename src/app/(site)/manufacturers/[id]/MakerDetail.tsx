"use client";
import Link from "next/link";
import { ArrowLeft, Check, Globe, Mail, MapPin, Phone } from "lucide-react";
import { useCatalog } from "@/components/CatalogProvider";
import ProductCard from "@/components/ProductCard";
import { useI18n } from "@/i18n/I18nProvider";
import { track } from "@/lib/track";

export default function MakerDetail({ id }: { id: string }) {
  const { t, td, show, na } = useI18n();
  const { getManufacturer, productsOf } = useCatalog();
  const m = getManufacturer(id)!;
  const items = productsOf(m.id);

  const info: [string, string][] = [
    [t("product.serviceAreas"), show(m.serviceAreas)],
    [t("product.warranty"), show(m.warranty)],
    [t("maker.afterSales"), show(m.afterSales)],
    [t("maker.leadTime"), show(m.leadTime)],
    [t("maker.references"), show(m.references)],
  ];

  return (
    <>
      <section className="bg-movah-burgundy py-12 text-white">
        <div className="container-movah">
          <Link href="/manufacturers" className="mb-6 inline-flex items-center gap-1 text-sm font-bold text-white/70 hover:text-white">
            <ArrowLeft className="size-4" /> {t("maker.back")}
          </Link>
          <div className="flex items-center gap-5">
            <span
              className="grid size-20 shrink-0 place-items-center rounded-3xl border-4 border-white/20 text-3xl font-black"
              style={{ background: m.color }}
            >
              {td(m.name).slice(0, 1)}
            </span>
            <div>
              <h1 className="text-3xl font-black sm:text-4xl">
                {td(m.name)}
                {m.sponsored && <span className="ml-3 rounded-full bg-movah-red px-2 py-0.5 align-middle text-xs text-white">PR</span>}
              </h1>
              <p className="mt-1 text-white/70">{td(m.tagline)}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="container-movah grid gap-10 py-10 grid-cols-1 lg:grid-cols-[1fr_340px]">
        <div>
          <h2 className="section-title">{t("maker.intro")}</h2>
          <p className="mt-4 leading-relaxed text-movah-wine/80">{td(m.description)}</p>

          <h3 className="mt-10 text-xl font-black">{t("maker.strengths")}</h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {m.strengths.map((s) => (
              <li key={s} className="card flex items-start gap-2 p-4 font-bold">
                <Check className="mt-0.5 size-5 shrink-0" /> {td(s)}
              </li>
            ))}
          </ul>

          <h3 className="mt-10 text-xl font-black">{t("maker.service")}</h3>
          <dl className="card mt-4 divide-y overflow-hidden">
            {info.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[140px_1fr] sm:grid-cols-[200px_1fr]">
                <dt className="bg-movah-rose/50 p-4 text-sm font-bold">{k}</dt>
                <dd className={`p-4 text-sm ${v === na ? "text-movah-wine/40" : ""}`}>{v}</dd>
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
            {m.phone ? <a href={`tel:${m.phone}`} onClick={() => track("PHONE_CLICK", { maker: m.id })} className="underline">{m.phone}</a> : na}
          </p>
          <p className="flex items-start gap-2 text-sm">
            <Globe className="size-4 shrink-0" />
            {m.website ? (
              <a href={m.website} onClick={() => track("WEBSITE_CLICK", { maker: m.id })} target="_blank" rel="noopener noreferrer" className="break-all underline">
                {t("maker.website")}
              </a>
            ) : (
              na
            )}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {m.specialties.map((s) => (
              <span key={s} className="rounded-full bg-movah-rose px-2.5 py-0.5 text-xs font-bold">
                {td(s)}
              </span>
            ))}
          </div>
          <Link href={`/contact?maker=${m.id}`} className="btn-primary w-full">
            <Mail className="size-4" /> {t("maker.contact")}
          </Link>
        </aside>
      </div>

      <section className="container-movah">
        <h2 className="section-title">{t("maker.models", { count: items.length })}</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </>
  );
}
