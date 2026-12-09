"use client";
import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { usages } from "@/data/catalog";
import { useCatalog } from "@/components/CatalogProvider";
import { useI18n } from "@/i18n/I18nProvider";
import { visitorId } from "@/lib/track";

// Liste des préfectures laissée en japonais (adresses au Japon).
const prefectures =
  "北海道,青森県,岩手県,宮城県,秋田県,山形県,福島県,茨城県,栃木県,群馬県,埼玉県,千葉県,東京都,神奈川県,新潟県,富山県,石川県,福井県,山梨県,長野県,岐阜県,静岡県,愛知県,三重県,滋賀県,京都府,大阪府,兵庫県,奈良県,和歌山県,鳥取県,島根県,岡山県,広島県,山口県,徳島県,香川県,愛媛県,高知県,福岡県,佐賀県,長崎県,熊本県,大分県,宮崎県,鹿児島県,沖縄県".split(",");

export default function ContactForm({
  initialProduct,
  initialMaker,
  initialType,
}: {
  initialProduct: string;
  initialMaker: string;
  initialType: "quote" | "ad";
}) {
  const { t, td, locale, budgetFactor } = useI18n();
  const { manufacturers, products } = useCatalog();
  const fromProduct = products.find((p) => p.id === initialProduct)?.manufacturerId;
  const [type, setType] = useState(initialType);
  const [makers, setMakers] = useState<string[]>([initialMaker || fromProduct].filter(Boolean) as string[]);
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!navigator.onLine) {
      setStatus("error");
      setError(t("contact.errOffline"));
      return;
    }
    setStatus("sending");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const budget = Number(data.budget);
    const budgetYen = Number.isFinite(budget) && budget > 0 ? Math.round(budget * budgetFactor) : null;
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, budgetYen, locale, visitorId: visitorId(), type, manufacturerIds: makers, consent: data.consent === "on" }),
    }).catch(() => null);
    if (res?.ok) setStatus("ok");
    else {
      setStatus("error");
      const code = (await res?.json().catch(() => null))?.error;
      setError(code === "invalid" ? t("contact.errInvalid") : code === "consent" ? t("contact.errConsent") : t("contact.errGeneric"));
    }
  }

  if (status === "ok") {
    return (
      <div className="card flex flex-col items-center p-12 text-center">
        <CheckCircle2 className="size-16 text-green-600" />
        <p className="mt-4 text-2xl font-black">{t("contact.sentTitle")}</p>
        <p className="mt-2 text-movah-wine/70">{t("contact.sentText")}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-6 p-6 sm:p-8">
      <div className="grid grid-cols-2 gap-2 rounded-full bg-movah-rose p-1">
        {(
          [
            ["quote", "contact.typeQuote"],
            ["ad", "contact.typeAd"],
          ] as const
        ).map(([k, l]) => (
          <button
            type="button"
            key={k}
            onClick={() => setType(k)}
            className={`rounded-full py-2 text-sm font-bold ${type === k ? "bg-movah-burgundy text-white" : ""}`}
          >
            {t(l)}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">{t("contact.name")} *</label>
          <input name="fullName" required className="input" autoComplete="name" />
        </div>
        <div>
          <label className="label">{t("contact.email")} *</label>
          <input name="email" type="email" required className="input" autoComplete="email" />
        </div>
        <div>
          <label className="label">{t("contact.phone")}</label>
          <input name="phone" type="tel" className="input" autoComplete="tel" />
        </div>
        <div>
          <label className="label">{type === "ad" ? t("contact.company") : t("contact.prefecture")}</label>
          {type === "ad" ? (
            <input name="prefecture" className="input" autoComplete="organization" />
          ) : (
            <select name="prefecture" className="input" defaultValue="">
              <option value="">{t("contact.choose")}</option>
              {prefectures.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {type === "quote" && (
        <>
          <div>
            <label className="label">{t("contact.product")}</label>
            <select name="productId" className="input" defaultValue={initialProduct}>
              <option value="">{t("contact.productNone")}</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {td(p.name)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <p className="label">{t("contact.makers")}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {manufacturers.map((m) => (
                <label
                  key={m.id}
                  className={`flex cursor-pointer items-center gap-2 rounded-xl border-2 p-3 text-sm font-bold ${
                    makers.includes(m.id) ? "border-movah-burgundy bg-movah-rose" : ""
                  }`}
                >
                  <input
                    type="checkbox"
                    className="accent-movah-burgundy"
                    checked={makers.includes(m.id)}
                    onChange={(e) => setMakers(e.target.checked ? [...makers, m.id] : makers.filter((x) => x !== m.id))}
                  />
                  {td(m.name)}
                </label>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">{t("contact.budget", { unit: t("common.budgetUnit") })}</label>
              <input name="budget" type="number" min={0} className="input" />
            </div>
            <div>
              <label className="label">{t("contact.usage")}</label>
              <select name="usage" className="input" defaultValue="">
                <option value="">{t("contact.choose")}</option>
                {usages.map((u) => (
                  <option key={u.id} value={u.id}>
                    {t(`usages.${u.id}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </>
      )}

      <div>
        <label className="label">{t("contact.message")}</label>
        <textarea name="message" rows={5} className="input" placeholder={t("contact.messagePh")} />
      </div>

      <label className="flex items-start gap-2 text-sm">
        <input name="consent" type="checkbox" required className="mt-1 accent-movah-burgundy" />
        <span>
          {t("contact.consent")} *{" "}
          <Link href="/privacy" target="_blank" className="font-bold underline">
            {t("footer.privacy")}
          </Link>
        </span>
      </label>

      {status === "error" && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <button disabled={status === "sending"} className="btn-primary w-full disabled:opacity-60">
        {status === "sending" && <Loader2 className="size-4 animate-spin" />}
        {t("contact.send")}
      </button>
    </form>
  );
}
