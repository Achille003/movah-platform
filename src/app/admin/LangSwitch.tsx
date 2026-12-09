"use client";
import { useTransition } from "react";
import { Languages } from "lucide-react";
import { setAdminLang } from "./actions";

const LANGS = [
  ["ja", "日本語"],
  ["en", "EN"],
  ["fr", "FR"],
] as const;

/** Sélecteur de langue du tableau de bord (japonais / anglais / français). */
export default function LangSwitch({ current, label, light }: { current: string; label: string; light?: boolean }) {
  const [pending, start] = useTransition();
  return (
    <div role="group" aria-label={label} className={`flex items-center gap-1 text-xs font-bold ${pending ? "opacity-60" : ""}`}>
      <Languages className={`mr-1 size-4 ${light ? "text-white/60" : "text-movah-wine/60"}`} aria-hidden />
      {LANGS.map(([code, name]) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={current === code}
          disabled={pending}
          onClick={() => start(() => setAdminLang(code))}
          className={`rounded-full px-2.5 py-1 ${
            current === code
              ? light
                ? "bg-white text-movah-burgundy"
                : "bg-movah-burgundy text-white"
              : light
                ? "text-white/80 hover:bg-white/10"
                : "bg-white hover:bg-movah-rose"
          }`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
