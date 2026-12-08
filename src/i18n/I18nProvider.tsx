"use client";
// Traduction côté client : toutes les langues sont incluses dans l'app (PWA),
// donc le changement de langue fonctionne aussi hors ligne. Le choix est mémorisé.
import { createContext, useContext, useEffect, useSyncExternalStore } from "react";
import { defaultLocale, isLocale, locales, type Locale } from "./locales";
import type { PartialMessages } from "./messages/ja";
import ja from "./messages/ja";
import en from "./messages/en";
import fr from "./messages/fr";
import sw from "./messages/sw";
import si from "./messages/si";
import zh from "./messages/zh";
import ko from "./messages/ko";
import vi from "./messages/vi";
import pt from "./messages/pt";
import es from "./messages/es";
import ne from "./messages/ne";
import dataEn from "./data/en";
import dataFr from "./data/fr";

const messages: Record<Locale, PartialMessages> = { ja, en, fr, sw, si, zh, ko, vi, pt, es, ne };
// Données du catalogue (textes des fiches) : traduites en anglais et français ;
// les autres langues retombent sur l'anglais en attendant les vraies données fabricants.
const dataDicts: Partial<Record<Locale, Record<string, string>>> = { en: dataEn, fr: dataFr };

const KEY = "movah-locale";
let current: Locale | null = null;
const listeners = new Set<() => void>();

function detect(): Locale {
  const saved = localStorage.getItem(KEY);
  if (isLocale(saved)) return saved;
  for (const lang of navigator.languages ?? [navigator.language]) {
    const base = lang.toLowerCase().split("-")[0];
    if (isLocale(base)) return base;
  }
  return "en";
}

const read = () => (current ??= detect());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function setLocale(l: Locale) {
  current = l;
  localStorage.setItem(KEY, l);
  listeners.forEach((fn) => fn());
}

function lookup(dict: PartialMessages, path: string): string | undefined {
  let node: unknown = dict;
  for (const part of path.split(".")) {
    if (node && typeof node === "object" && part in node) node = (node as Record<string, unknown>)[part];
    else return undefined;
  }
  return typeof node === "string" ? node : undefined;
}

export type Vars = Record<string, string | number>;

function build(locale: Locale) {
  const dict = messages[locale];
  const intl = locales.find((l) => l.code === locale)!.intl;
  const t = (key: string, vars?: Vars) => {
    // Texte manquant : anglais, puis japonais (langue source).
    let s = lookup(dict, key) ?? lookup(en, key) ?? lookup(ja, key) ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
    return s;
  };
  const na = t("common.na");
  const num = (v: number) => v.toLocaleString(intl);
  /** Traduit un texte du catalogue (source japonaise). */
  const td = (s: string) => {
    if (locale === "ja") return s;
    return dataDicts[locale]?.[s] ?? dataEn[s] ?? s;
  };
  /** Valeur de fiche : texte traduit / nombre formaté, ou « non renseigné ». */
  const show = (v: string | number | null | undefined, unit = "") =>
    v == null || v === "" ? na : typeof v === "number" ? `${num(v)}${unit}` : td(v);
  /** Prix court : « 442万円 » en japonais, « ¥4.42M » ailleurs. */
  const price = (v: number | null) => {
    if (v == null) return na;
    if (locale === "ja") return `${num(Math.round(v / 10_000))}万円`;
    return new Intl.NumberFormat(intl, { style: "currency", currency: "JPY", notation: "compact", maximumFractionDigits: 2 }).format(v);
  };
  /** Prix complet : « 1,234,000円 » / « ¥1,234,000 ». */
  const priceFull = (v: number) =>
    locale === "ja" ? `${num(Math.round(v))}円` : new Intl.NumberFormat(intl, { style: "currency", currency: "JPY" }).format(Math.round(v));
  /** Les montants saisis sont en 万円 en japonais, en yens ailleurs. */
  const budgetFactor = locale === "ja" ? 10_000 : 1;
  const list = (key: string) => t(key).split("|");
  return { locale, t, td, show, price, priceFull, num, na, list, budgetFactor, setLocale };
}

export type I18n = ReturnType<typeof build>;
const cache = new Map<Locale, I18n>();
const get = (l: Locale) => cache.get(l) ?? (cache.set(l, build(l)), cache.get(l)!);

const I18nContext = createContext<I18n>(get(defaultLocale));

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(subscribe, read, () => defaultLocale);
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return <I18nContext.Provider value={get(locale)}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);

/** Pour insérer un texte traduit dans un composant serveur. */
export function T({ k, vars }: { k: string; vars?: Vars }) {
  return <>{useI18n().t(k, vars)}</>;
}
