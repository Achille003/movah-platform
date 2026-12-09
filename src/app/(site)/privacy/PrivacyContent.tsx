"use client";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { privacyDocs } from "@/data/privacy";
import { useI18n } from "@/i18n/I18nProvider";

export default function PrivacyContent() {
  const { locale, t } = useI18n();
  // Japonais = version de référence ; anglais pour les langues sans traduction.
  const doc = privacyDocs[locale] ?? privacyDocs.en;
  return (
    <article className="container-movah max-w-3xl py-16">
      <p className="eyebrow">
        <ShieldCheck className="size-4" /> PRIVACY
      </p>
      <h1 className="mt-3 text-3xl font-black sm:text-4xl">{doc.title}</h1>
      <p className="mt-2 text-sm text-movah-wine/60">{doc.updated}</p>
      {doc.note && <p className="mt-4 rounded-xl bg-movah-rose p-3 text-sm">{doc.note}</p>}
      <p className="mt-8 leading-relaxed">{doc.intro}</p>
      {doc.sections.map((s) => (
        <section key={s.h} className="mt-10">
          <h2 className="text-xl font-black">{s.h}</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
            {s.items.map((it) => (
              <li key={it}>{it}</li>
            ))}
          </ul>
        </section>
      ))}
      <Link href="/contact" className="btn-primary mt-12">
        {t("nav.contact")}
      </Link>
    </article>
  );
}
