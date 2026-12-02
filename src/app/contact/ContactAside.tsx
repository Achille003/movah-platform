"use client";
import { Mail, Clock, Megaphone } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

const blocks = [Mail, Clock, Megaphone];

export default function ContactAside() {
  const { t } = useI18n();
  return (
    <aside className="space-y-4">
      {blocks.map((Icon, i) => (
        <div key={i} className="card flex gap-4 p-5">
          <Icon className="size-6 shrink-0 text-movah-wine" />
          <div>
            <p className="font-black">{t(`contact.b${i + 1}t`)}</p>
            <p className="text-sm text-movah-wine/70">{t(`contact.b${i + 1}`)}</p>
          </div>
        </div>
      ))}
    </aside>
  );
}
