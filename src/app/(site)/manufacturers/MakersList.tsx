"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useCatalog } from "@/components/CatalogProvider";
import AdSlot from "@/components/AdSlot";
import PageHero from "@/components/PageHero";
import { useI18n } from "@/i18n/I18nProvider";

export default function MakersList() {
  const { t, td } = useI18n();
  const { manufacturers, productsOf } = useCatalog();
  const list = [...manufacturers].sort((a, b) => Number(b.sponsored) - Number(a.sponsored));
  return (
    <>
      <PageHero eyebrow="MANUFACTURERS" title="makers.title" lead="makers.lead" />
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
                {td(m.name).slice(0, 1)}
              </span>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-black group-hover:underline">{td(m.name)}</h2>
                  {m.sponsored && (
                    <span className="rounded-full bg-movah-burgundy px-2 py-0.5 text-[10px] font-bold text-white">PR</span>
                  )}
                </div>
                <p className="text-sm text-movah-wine/70">{td(m.tagline)}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {m.specialties.map((s) => (
                    <span key={s} className="rounded-full bg-movah-rose px-2.5 py-0.5 text-xs font-bold">
                      {td(s)}
                    </span>
                  ))}
                </div>
                <p className="mt-3 flex items-center gap-1 text-sm font-bold">
                  {t("makers.models", { count: productsOf(m.id).length })} <ArrowRight className="size-4" />
                </p>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-center gap-4 rounded-3xl bg-movah-burgundy p-8 text-center text-white sm:flex-row sm:justify-between sm:text-left">
          <div>
            <p className="text-xl font-black">{t("partners.ctaTitle")}</p>
            <p className="mt-1 text-sm text-white/70">{t("partners.ctaText")}</p>
          </div>
          <Link href="/partners" className="btn-accent shrink-0">
            {t("partners.ctaButton")}
          </Link>
        </div>
        <AdSlot className="mt-10" />
      </div>
    </>
  );
}
