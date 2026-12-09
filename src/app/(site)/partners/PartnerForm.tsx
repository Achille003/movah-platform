"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { CheckCircle2, Loader2, Plus, Trash2 } from "lucide-react";
import { categories, usages } from "@/data/catalog";
import { useI18n } from "@/i18n/I18nProvider";
import { submitListing, type PartnerState } from "./actions";

const MAX_MODELS = 10;
const MAX_FILE = 5 * 1024 * 1024;
const MAX_TOTAL = 25 * 1024 * 1024;

function Field({ label, name, required, type = "text", area, hint, ph }: { label: string; name: string; required?: boolean; type?: string; area?: boolean; hint?: string; ph?: string }) {
  const { t } = useI18n();
  return (
    <div>
      <label className="label" htmlFor={name}>
        {label} {required && <span className="text-xs text-movah-red-dark">（{t("partners.required")}）</span>}
      </label>
      {area ? (
        <textarea id={name} name={name} required={required} rows={3} className="input" placeholder={ph} />
      ) : (
        <input id={name} name={name} required={required} type={type} className="input" placeholder={ph} min={type === "number" ? 0 : undefined} step={type === "number" ? "any" : undefined} />
      )}
      {hint && <p className="mt-1 text-xs text-movah-wine/60">{hint}</p>}
    </div>
  );
}

export default function PartnerForm() {
  const { t } = useI18n();
  const [models, setModels] = useState<number[]>([0]);
  const [next, setNext] = useState(1);
  const [state, setState] = useState<PartnerState>(null);
  const [pending, start] = useTransition();
  const p = (k: number, f: string) => `m${k}_${f}`;

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!navigator.onLine) return setState({ error: "generic" });
    const fd = new FormData(e.currentTarget);
    // Contrôle des fichiers avant l'envoi (évite d'attendre pour rien).
    const files = [...fd.values()].filter((v): v is File => v instanceof File && v.size > 0);
    const big = files.find((f) => f.size > MAX_FILE);
    if (big) return setState({ error: "file", file: big.name });
    if (files.reduce((s, f) => s + f.size, 0) > MAX_TOTAL) return setState({ error: "tooBig" });
    fd.set("modelKeys", models.join(","));
    start(async () => {
      const r: PartnerState = await submitListing(null, fd).catch(() => ({ error: "generic" }));
      setState(r);
      if (r?.ok) window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  if (state?.ok) {
    return (
      <div className="card flex flex-col items-center p-12 text-center">
        <CheckCircle2 className="size-16 text-green-600" />
        <p className="mt-4 text-2xl font-black">{t("partners.sentTitle")}</p>
        <p className="mt-2 text-movah-wine/70">{t("partners.sentText")}</p>
      </div>
    );
  }

  const error =
    state?.error === "file"
      ? t("partners.errFile", { file: state.file ?? "" })
      : state?.error === "tooBig"
        ? t("partners.errTooBig")
        : state?.error === "required"
          ? t("partners.errRequired")
          : state?.error
            ? navigator.onLine
              ? t("partners.errGeneric")
              : t("partners.errOffline")
            : null;

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      {/* piège à robots : invisible pour les humains */}
      <input type="text" name="company_website_confirm" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      <section className="card space-y-4 p-6 sm:p-8">
        <h2 className="text-xl font-black">{t("partners.secCompany")}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("partners.companyName")} name="companyName" required />
          <Field label={t("partners.companyNameEn")} name="companyNameEn" ph="Example Trailer Co., Ltd." />
          <Field label={t("partners.website")} name="website" ph="https://example.co.jp" />
          <Field label={t("partners.address")} name="address" />
          <Field label={t("partners.phone")} name="phone" type="tel" />
          <Field label={t("partners.email")} name="email" type="email" />
        </div>
        <Field label={t("partners.tagline")} name="tagline" />
        <Field label={t("partners.description")} name="description" area />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("partners.specialties")} name="specialties" area />
          <Field label={t("partners.strengths")} name="strengths" area />
          <Field label={t("partners.serviceAreas")} name="serviceAreas" />
          <Field label={t("partners.leadTime")} name="leadTime" />
          <Field label={t("partners.warranty")} name="warranty" />
          <Field label={t("partners.afterSales")} name="afterSales" />
        </div>
        <Field label={t("partners.references")} name="references" area />
        <div>
          <label className="label" htmlFor="logo">{t("partners.logo")}</label>
          <input id="logo" name="logo" type="file" accept="image/jpeg,image/png,image/webp" className="input" />
        </div>
      </section>

      <section className="card space-y-4 p-6 sm:p-8">
        <h2 className="text-xl font-black">{t("partners.secContact")}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label={t("partners.contactName")} name="contactName" required />
          <Field label={t("partners.contactEmail")} name="contactEmail" type="email" required />
          <Field label={t("partners.contactPhone")} name="contactPhone" type="tel" />
        </div>
        <p className="text-sm text-movah-wine/70">{t("partners.contactHint")}</p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-black">{t("partners.secModels")}</h2>
        <p className="rounded-2xl bg-movah-rose p-4 text-sm">{t("partners.trailerHint")}</p>
        {models.map((k, i) => (
          <fieldset key={k} className="card space-y-4 p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <legend className="text-lg font-black">{t("partners.model", { n: i + 1 })}</legend>
              {models.length > 1 && (
                <button type="button" onClick={() => setModels(models.filter((x) => x !== k))} className="flex items-center gap-1 text-sm text-movah-red-dark underline">
                  <Trash2 className="size-4" /> {t("partners.removeModel")}
                </button>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("partners.name")} name={p(k, "name")} required />
              <div>
                <label className="label" htmlFor={p(k, "category")}>{t("partners.category")}</label>
                <select id={p(k, "category")} name={p(k, "category")} className="input" defaultValue="trailer">
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{t(`categories.${c.id}`)}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <p className="label">{t("partners.usages")}</p>
              <div className="flex flex-wrap gap-2">
                {usages.map((u) => (
                  <label key={u.id} className="flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm has-checked:border-movah-burgundy has-checked:bg-movah-rose">
                    <input type="checkbox" name={p(k, "usages")} value={u.id} className="accent-movah-burgundy" />
                    {t(`usages.${u.id}`)}
                  </label>
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("partners.price")} name={p(k, "price")} type="number" ph="4422000" />
              <Field label={t("partners.priceNote")} name={p(k, "priceNote")} />
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
              <Field label={t("partners.length")} name={p(k, "length")} type="number" />
              <Field label={t("partners.width")} name={p(k, "width")} type="number" />
              <Field label={t("partners.height")} name={p(k, "height")} type="number" />
              <Field label={t("partners.area")} name={p(k, "area")} type="number" />
              <Field label={t("partners.weight")} name={p(k, "weight")} type="number" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("partners.chassis")} name={p(k, "chassis")} />
              <Field label={t("partners.materials")} name={p(k, "materials")} />
              <Field label={t("partners.insulation")} name={p(k, "insulation")} />
              <Field label={t("partners.layout")} name={p(k, "layout")} />
              <Field label={t("partners.capacity")} name={p(k, "capacity")} />
              <Field label={t("partners.warranty")} name={p(k, "warranty")} />
              <Field label={t("partners.license")} name={p(k, "license")} />
              <Field label={t("partners.registration")} name={p(k, "registration")} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("partners.utilities")} name={p(k, "utilities")} area />
              <Field label={t("partners.installation")} name={p(k, "installation")} area />
              <Field label={t("partners.delivery")} name={p(k, "delivery")} area />
              <Field label={t("partners.customization")} name={p(k, "customization")} area />
            </div>
            <Field label={t("partners.features")} name={p(k, "features")} area />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor={p(k, "photos")}>{t("partners.photos")}</label>
                <input id={p(k, "photos")} name={p(k, "photos")} type="file" multiple accept="image/jpeg,image/png,image/webp" className="input" />
              </div>
              <div>
                <label className="label" htmlFor={p(k, "plan")}>{t("partners.floorPlan")}</label>
                <input id={p(k, "plan")} name={p(k, "plan")} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="input" />
              </div>
            </div>
          </fieldset>
        ))}
        {models.length < MAX_MODELS && (
          <button
            type="button"
            onClick={() => {
              setModels([...models, next]);
              setNext(next + 1);
            }}
            className="btn-outline w-full"
          >
            <Plus className="size-4" /> {t("partners.addModel")}
          </button>
        )}
      </section>

      <section className="card space-y-3 p-6 sm:p-8">
        <h2 className="text-xl font-black">{t("partners.secConsent")}</h2>
        <label className="flex items-start gap-2 text-sm">
          <input name="consentPublish" type="checkbox" required className="mt-1 accent-movah-burgundy" />
          {t("partners.consentPublish")}
        </label>
        <label className="flex items-start gap-2 text-sm">
          <input name="consentLeads" type="checkbox" required className="mt-1 accent-movah-burgundy" />
          {t("partners.consentLeads")}
        </label>
        <Link href="/privacy" target="_blank" className="inline-block text-sm font-bold underline">
          {t("footer.privacy")}
        </Link>
      </section>

      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <button disabled={pending} className="btn-primary w-full disabled:opacity-60">
        {pending && <Loader2 className="size-4 animate-spin" />}
        {pending ? t("partners.sending") : t("partners.submit")}
      </button>
    </form>
  );
}
