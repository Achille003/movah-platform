"use client";
import { Check, Plus } from "lucide-react";
import { useCompare } from "./CompareProvider";

export default function CompareButton({ id }: { id: string }) {
  const { has, toggle } = useCompare();
  const on = has(id);
  return (
    <button onClick={() => toggle(id)} className={on ? "btn-primary" : "btn-accent"} aria-pressed={on}>
      {on ? <Check className="size-4" /> : <Plus className="size-4" />}
      {on ? "比較リストに追加済み" : "比較に追加"}
    </button>
  );
}
