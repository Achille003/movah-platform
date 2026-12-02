"use client";
import { useI18n } from "@/i18n/I18nProvider";

/** Bandeau bordeaux en haut des pages (titre + sous-titre traduits). */
export default function PageHero({ eyebrow, title, lead }: { eyebrow: string; title: string; lead?: string }) {
  const { t } = useI18n();
  return (
    <section className="bg-movah-burgundy py-12 text-white">
      <div className="container-movah">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-black sm:text-4xl">{t(title)}</h1>
        {lead && <p className="mt-2 text-white/70">{t(lead)}</p>}
      </div>
    </section>
  );
}
