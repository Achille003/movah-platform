"use client";
import { createContext, useContext, useSyncExternalStore } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { track } from "@/lib/track";

export const MAX_COMPARE = 4;
const KEY = "movah-compare";
const EMPTY: string[] = [];

// Petit store basé sur localStorage (persistant entre les pages et les visites).
let cache: string[] | null = null;
const listeners = new Set<() => void>();

function read(): string[] {
  if (cache) return cache;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(saved) ? saved.slice(0, MAX_COMPARE) : [];
  } catch {
    cache = [];
  }
  return cache!;
}

function write(next: string[]) {
  cache = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

type Ctx = {
  ids: string[];
  toggle: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
  has: (id: string) => boolean;
};

const CompareContext = createContext<Ctx | null>(null);

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const ids = useSyncExternalStore(subscribe, read, () => EMPTY);
  const { t } = useI18n();

  const value: Ctx = {
    ids,
    has: (id) => ids.includes(id),
    toggle: (id) => {
      if (ids.includes(id)) write(ids.filter((x) => x !== id));
      else if (ids.length < MAX_COMPARE) {
        write([...ids, id]);
        track("COMPARE_ADD", { product: id });
      }
      else alert(t("common.maxCompare", { max: MAX_COMPARE }));
    },
    remove: (id) => write(ids.filter((x) => x !== id)),
    clear: () => write([]),
  };

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error("useCompare must be used inside CompareProvider");
  return ctx;
}
