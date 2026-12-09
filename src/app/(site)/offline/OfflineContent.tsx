"use client";
import Link from "next/link";
import { WifiOff } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

export default function OfflineContent() {
  const { t } = useI18n();
  return (
    <div className="container-movah flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <span className="grid size-20 place-items-center rounded-full bg-movah-rose">
        <WifiOff className="size-9 text-movah-red" />
      </span>
      <h1 className="mt-6 text-2xl font-black">{t("offline.title")}</h1>
      <p className="mt-2 max-w-md text-movah-wine">{t("offline.text")}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/products" className="btn-primary">
          {t("offline.toProducts")}
        </Link>
        <Link href="/manufacturers" className="btn-outline">
          {t("offline.toMakers")}
        </Link>
      </div>
    </div>
  );
}
