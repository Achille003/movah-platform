"use client";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Search, Scale, Calculator, Handshake, Compass, ShieldCheck, Users, Target } from "lucide-react";
import { usages, categories } from "@/data/catalog";
import { useCatalog } from "@/components/CatalogProvider";
import ProductCard from "@/components/ProductCard";
import HouseVisual from "@/components/HouseVisual";
import AdSlot from "@/components/AdSlot";
import TeamGrid from "@/components/TeamGrid";
import { useI18n } from "@/i18n/I18nProvider";

const services = [Compass, Scale, Calculator, Handshake];
const steps = [Target, ShieldCheck, Users];

export default function HomeContent() {
  const { t, td, show, price } = useI18n();
  const { manufacturers, products, getProduct } = useCatalog();
  // Exemple de comparaison : deux modèles réels (ou les deux premiers publiés).
  const sampleA = getProduct("imago-etel") ?? products[0];
  const sampleB = getProduct("flicker-wide") ?? products.find((p) => p !== sampleA);
  const popular = products.filter((p) => p.popular).slice(0, 3);
  const latest = products.filter((p) => p.isNew).slice(0, 3);
  const featured = [...manufacturers].sort((a, b) => Number(b.sponsored) - Number(a.sponsored)).slice(0, 4);

  const sampleRows = !sampleA || !sampleB ? [] : [
    [t("product.price"), price(sampleA.priceJpy), price(sampleB.priceJpy)],
    [t("common.area"), show(sampleA.areaM2, " m²"), show(sampleB.areaM2, " m²")],
    [t("product.weight"), show(sampleA.weightKg, " kg"), show(sampleB.weightKg, " kg")],
    [t("product.license"), show(sampleA.license), show(sampleB.license)],
  ];

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-movah-burgundy text-white">
        <div className="pattern-diagonal absolute inset-0" aria-hidden />
        <Image
          src="/logo-white.png"
          alt=""
          width={916}
          height={640}
          className="pointer-events-none absolute -right-24 -bottom-16 w-[560px] max-w-none opacity-[0.07]"
          aria-hidden
        />
        <div className="container-movah relative grid items-center gap-10 py-16 grid-cols-1 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="eyebrow">HOME IN MOTION ・ 動く家</p>
            <h1 className="mt-4 text-4xl leading-tight font-black sm:text-5xl lg:text-6xl">
              {t("home.title1")}
              <br />
              <span className="text-movah-red">{t("home.title2")}</span>
            </h1>
            <p className="mt-5 max-w-lg text-white/80">{t("home.lead")}</p>

            <form action="/products" className="mt-8 flex max-w-xl rounded-full bg-white p-1.5 shadow-xl">
              <Search className="my-auto ml-4 size-5 shrink-0 text-movah-wine/50" />
              <input
                name="q"
                placeholder={t("home.searchPlaceholder")}
                className="min-w-0 flex-1 bg-transparent px-3 text-movah-burgundy outline-none"
              />
              <button className="btn-primary">{t("home.search")}</button>
            </form>

            <div className="mt-6 flex flex-wrap gap-2">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/products?category=${c.id}`}
                  className="rounded-full border border-white/30 px-4 py-1.5 text-sm hover:bg-white/10"
                >
                  {t(`categories.${c.id}`)}
                </Link>
              ))}
            </div>
          </div>

          <div className="relative hidden lg:block">
            <HouseVisual category="trailer" color="#270000" className="aspect-[4/3] rounded-3xl" />
            <div className="absolute -bottom-6 -left-6 rounded-2xl bg-white p-5 text-movah-burgundy shadow-xl">
              <p className="text-3xl font-black">{products.length}</p>
              <p className="text-xs font-bold">{t("home.statModels")}</p>
            </div>
            <div className="absolute -top-6 -right-4 rounded-2xl bg-movah-red p-5 text-white shadow-xl">
              <p className="text-3xl font-black">{manufacturers.length}</p>
              <p className="text-xs font-bold">{t("home.statMakers")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="container-movah py-20">
        <div className="text-center">
          <p className="eyebrow">OUR SERVICES</p>
          <h2 className="section-title mt-2">{t("home.servicesTitle")}</h2>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((Icon, i) => (
            <div key={i} className="card p-6 transition hover:shadow-lg">
              <div className="flex items-center justify-between">
                <span className="grid size-12 place-items-center rounded-2xl bg-movah-burgundy text-movah-red">
                  <Icon className="size-6" />
                </span>
                <span className="text-4xl font-black text-movah-rose">0{i + 1}</span>
              </div>
              <h3 className="mt-4 text-xl font-black">{t(`home.s${i + 1}t`)}</h3>
              <p className="mt-2 text-sm text-movah-wine/70">{t(`home.s${i + 1}`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* USAGES */}
      <section className="bg-white py-20">
        <div className="container-movah">
          <p className="eyebrow">USAGE</p>
          <h2 className="section-title mt-2">{t("home.usageTitle")}</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
            {usages.map((u) => (
              <Link
                key={u.id}
                href={`/products?usage=${u.id}`}
                className="flex flex-col items-center gap-2 rounded-2xl border bg-movah-cream p-5 text-center transition hover:border-movah-burgundy hover:bg-movah-rose"
              >
                <span className="text-3xl">{u.icon}</span>
                <span className="text-xs font-bold">{t(`usages.${u.id}`)}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* POPULAR */}
      <section className="container-movah py-20">
        <div className="flex items-end justify-between">
          <div>
            <p className="eyebrow">POPULAR</p>
            <h2 className="section-title mt-2">{t("home.popularTitle")}</h2>
          </div>
          <Link href="/products" className="hidden items-center gap-1 text-sm font-bold hover:underline sm:flex">
            {t("common.seeAll")} <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <div className="container-movah">
        <AdSlot />
      </div>

      {/* NEW */}
      <section className="container-movah py-20">
        <p className="eyebrow">NEW ARRIVALS</p>
        <h2 className="section-title mt-2">{t("home.newTitle")}</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* COMPARE CTA */}
      <section className="container-movah">
        <div className="grid items-center gap-8 overflow-hidden rounded-3xl bg-movah-rose p-8 sm:p-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow">COMPARE</p>
            <h2 className="section-title mt-2">{t("home.compareTitle")}</h2>
            <p className="mt-4 text-movah-wine/80">{t("home.compareText")}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/products" className="btn-primary">
                {t("home.compareCta")} <ArrowRight className="size-4" />
              </Link>
              <Link href="/simulator" className="btn-outline">
                {t("home.simulateCta")}
              </Link>
            </div>
          </div>
          <div className="card overflow-hidden text-sm">
            <div className="grid grid-cols-3 bg-movah-burgundy font-bold text-white">
              <div className="p-3">{t("home.tableItem")}</div>
              <div className="truncate p-3">{sampleA && td(sampleA.name)}</div>
              <div className="truncate p-3">{sampleB && td(sampleB.name)}</div>
            </div>
            {sampleRows.map((r) => (
              <div key={r[0]} className="grid grid-cols-3 border-t">
                <div className="bg-movah-rose/50 p-3 font-bold">{r[0]}</div>
                <div className="p-3">{r[1]}</div>
                <div className="p-3">{r[2]}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MANUFACTURERS */}
      <section className="container-movah py-20">
        <div className="flex items-end justify-between">
          <div>
            <p className="eyebrow">MANUFACTURERS</p>
            <h2 className="section-title mt-2">{t("home.makersTitle")}</h2>
          </div>
          <Link href="/manufacturers" className="flex items-center gap-1 text-sm font-bold hover:underline">
            {t("nav.manufacturers")} <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((m) => (
            <Link key={m.id} href={`/manufacturers/${m.id}`} className="card relative p-6 transition hover:shadow-lg">
              {m.sponsored && (
                <span className="absolute top-4 right-4 rounded-full bg-movah-burgundy px-2 py-0.5 text-[10px] font-bold text-white">
                  PR
                </span>
              )}
              <span
                className="grid size-14 place-items-center rounded-2xl text-xl font-black text-white"
                style={{ background: m.color }}
              >
                {td(m.name).slice(0, 1)}
              </span>
              <h3 className="mt-4 font-black">{td(m.name)}</h3>
              <p className="mt-1 text-sm text-movah-wine/70">{td(m.tagline)}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* VISION */}
      <section className="bg-movah-burgundy py-20 text-white">
        <div className="container-movah grid gap-12 grid-cols-1 lg:grid-cols-2">
          <div>
            <p className="eyebrow">OUR VISION</p>
            <h2 className="section-title mt-2">{t("home.visionTitle")}</h2>
            <p className="mt-5 text-white/80">{t("home.visionText")}</p>
          </div>
          <ol className="space-y-4">
            {steps.map((Icon, i) => (
              <li key={i} className="flex gap-4 rounded-2xl bg-white/5 p-5">
                <Icon className="size-6 shrink-0 text-movah-red" />
                <div>
                  <p className="text-xs font-bold text-movah-red">STEP {i + 1}</p>
                  <p className="font-black">{t(`home.step${i + 1}t`)}</p>
                  <p className="text-sm text-white/70">{t(`home.step${i + 1}`)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* TEAM */}
      <section className="container-movah py-20">
        <div className="text-center">
          <p className="eyebrow">TEAM</p>
          <h2 className="section-title mt-2">{t("home.teamTitle")}</h2>
          <p className="mt-2 text-sm text-movah-wine/60">{t("about.university")}</p>
        </div>
        <TeamGrid />
        <div className="mt-8 text-center">
          <Link href="/about" className="btn-outline">
            {t("nav.about")} <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {/* CONTACT CTA */}
      <section className="container-movah">
        <div className="card flex flex-col items-center gap-6 p-10 text-center sm:p-14">
          <h2 className="section-title">{t("home.contactTitle")}</h2>
          <p className="max-w-2xl text-movah-wine/70">{t("home.contactText")}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="btn-primary">
              {t("nav.contact")} <ArrowRight className="size-4" />
            </Link>
            <Link href="/contact?type=ad" className="btn-outline">
              {t("footer.advertise")}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
