"use client";
import Link from "next/link";
import { ArrowRight, Eye, Feather, GraduationCap, Heart, Lightbulb, Quote, ShieldCheck, Target } from "lucide-react";
import TeamGrid from "@/components/TeamGrid";
import { useI18n } from "@/i18n/I18nProvider";

const values = [Feather, Eye, ShieldCheck, Lightbulb, Heart];

export default function AboutContent() {
  const { t, list } = useI18n();
  return (
    <>
      <section className="bg-movah-burgundy py-20 text-white">
        <div className="container-movah max-w-4xl text-center">
          <p className="eyebrow justify-center">ABOUT MOVAH</p>
          <h1 className="mt-3 text-4xl font-black sm:text-5xl">{t("about.title")}</h1>
          <p className="mx-auto mt-6 max-w-2xl text-white/80">{t("about.lead")}</p>
        </div>
      </section>

      <section className="container-movah grid gap-6 pt-20 md:grid-cols-2">
        <div className="rounded-3xl bg-movah-burgundy p-8 text-white">
          <Target className="size-8 text-movah-red" />
          <h2 className="mt-4 text-xl font-black">{t("about.missionTitle")}</h2>
          <p className="mt-2 text-white/80">{t("about.mission")}</p>
        </div>
        <div className="rounded-3xl bg-movah-rose p-8">
          <Lightbulb className="size-8 text-movah-red" />
          <h2 className="mt-4 text-xl font-black">{t("about.visionTitle")}</h2>
          <p className="mt-2 text-movah-wine">{t("about.vision")}</p>
        </div>
      </section>

      {/* NOTRE HISTOIRE (texte fourni par l'équipe) */}
      <section className="container-movah pt-20">
        <div className="grid gap-10 overflow-hidden rounded-3xl border bg-white p-8 sm:p-12 lg:grid-cols-[1fr_2fr]">
          <div>
            <p className="eyebrow">OUR STORY</p>
            <h2 className="section-title mt-2">{t("about.storyTitle")}</h2>
            <p className="mt-6 flex items-start gap-3 rounded-2xl bg-movah-rose p-4 text-sm font-bold">
              <GraduationCap className="size-6 shrink-0 text-movah-red" />
              {t("about.university")}
            </p>
          </div>
          <div className="space-y-4 text-movah-wine">
            <p className="text-lg font-black text-movah-burgundy">{t("about.story1")}</p>
            <p>{t("about.story2")}</p>
            <p>{t("about.story3")}</p>
            <p>{t("about.story4")}</p>
            <p>{t("about.story5")}</p>
            <blockquote className="relative rounded-2xl bg-movah-burgundy p-6 pl-14 font-bold text-white">
              <Quote className="absolute top-6 left-5 size-6 text-movah-red" />
              {t("about.story6")}
            </blockquote>
          </div>
        </div>
      </section>

      <section className="container-movah py-20">
        <p className="eyebrow">TEAM</p>
        <h2 className="section-title mt-2">{t("about.teamTitle")}</h2>
        <TeamGrid />
      </section>

      <section className="bg-white py-20">
        <div className="container-movah">
          <p className="eyebrow">VALUES</p>
          <h2 className="section-title mt-2 mb-8">{t("about.valuesTitle")}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {values.map((Icon, i) => (
              <div key={i} className="card p-8">
                <Icon className="size-8 text-movah-red" />
                <h3 className="mt-4 text-xl font-black">{t(`about.v${i + 1}t`)}</h3>
                <p className="mt-2 text-sm text-movah-wine/70">{t(`about.v${i + 1}`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-movah py-20">
        <p className="eyebrow">ROADMAP</p>
        <h2 className="section-title mt-2">{t("about.roadmapTitle")}</h2>
        <div className="mt-10 grid gap-6 grid-cols-1 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className={`rounded-3xl p-8 ${n === 1 ? "bg-movah-burgundy text-white" : "border bg-white"}`}>
              <p className={`text-sm font-black ${n === 1 ? "text-movah-red" : "text-movah-wine/60"}`}>
                STEP {n} {n === 1 && `｜${t("about.current")}`}
              </p>
              <h3 className="mt-2 text-xl font-black">{t(`home.step${n}t`)}</h3>
              <ul className="mt-4 space-y-1.5 text-sm">
                {list(`about.r${n}`).map((it) => (
                  <li key={it}>・{it}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 text-center">
          <Link href="/contact" className="btn-primary">
            {t("nav.contact")} <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
