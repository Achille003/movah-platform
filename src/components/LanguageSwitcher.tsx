"use client";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { locales } from "@/i18n/locales";
import { useI18n } from "@/i18n/I18nProvider";

export default function LanguageSwitcher({ dark = false, up = false }: { dark?: boolean; up?: boolean }) {
  const { locale, setLocale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = locales.find((l) => l.code === locale)!;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t("nav.language")}
        className={`flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold transition ${
          dark ? "border border-white/30 text-white hover:bg-white/10" : "hover:bg-movah-rose"
        }`}
      >
        <Globe className="size-4" />
        <span>{current.label}</span>
        <ChevronDown className={`size-3.5 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label={t("nav.language")}
          className={`absolute right-0 z-[60] max-h-80 w-48 overflow-auto rounded-2xl border bg-white p-1.5 text-movah-burgundy shadow-xl ${
            up ? "bottom-full mb-2" : "top-full mt-2"
          }`}
        >
          {locales.map((l) => (
            <li key={l.code}>
              <button
                role="option"
                aria-selected={l.code === locale}
                lang={l.code}
                onClick={() => {
                  setLocale(l.code);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-bold hover:bg-movah-rose ${
                  l.code === locale ? "bg-movah-rose text-movah-red-dark" : ""
                }`}
              >
                {l.label}
                {l.code === locale && <Check className="size-4" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
