"use client";
import { team } from "@/data/team";
import { useI18n } from "@/i18n/I18nProvider";

/** Cartes de l'équipe : nom japonais en premier en japonais, nom latin ailleurs. */
export default function TeamGrid() {
  const { t, locale } = useI18n();
  return (
    <div className="mt-10 grid gap-6 sm:grid-cols-3">
      {team.map((m) => {
        const [main, sub] = locale === "ja" ? [m.nameJa, m.nameLatin] : [m.nameLatin, m.nameJa];
        return (
          <div key={m.id} className="card p-6 text-center">
            <span className="mx-auto grid size-20 place-items-center rounded-full bg-movah-burgundy text-2xl font-black text-white">
              {m.initials}
            </span>
            <p className="mt-4 text-lg font-black">{main}</p>
            <p className="text-xs text-movah-wine/50">{sub}</p>
            <p className="mt-2 inline-block rounded-full bg-movah-rose px-3 py-0.5 text-xs font-bold text-movah-red-dark">
              {t(`team.${m.id}Role`)}
            </p>
            <p className="mt-3 text-sm text-movah-wine/70">{t(`team.${m.id}Bio`)}</p>
          </div>
        );
      })}
    </div>
  );
}
