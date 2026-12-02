"use client";
import { Check, Plus } from "lucide-react";
import { useCompare } from "./CompareProvider";
import { useI18n } from "@/i18n/I18nProvider";

export default function CompareButton({ id }: { id: string }) {
  const { has, toggle } = useCompare();
  const { t } = useI18n();
  const on = has(id);
  return (
    <button onClick={() => toggle(id)} className={on ? "btn-primary" : "btn-accent"} aria-pressed={on}>
      {on ? <Check className="size-4" /> : <Plus className="size-4" />}
      {on ? t("common.addedToCompare") : t("common.addToCompare")}
    </button>
  );
}
