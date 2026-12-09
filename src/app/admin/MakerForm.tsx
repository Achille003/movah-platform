import type { Manufacturer } from "@/generated/prisma/client";
import { saveMaker } from "./actions";
import { getT } from "./i18n";
import { Check, F } from "./ui";

/** Formulaire constructeur (création et modification). */
export default async function MakerForm({ m }: { m?: Manufacturer }) {
  const { t: all } = await getT();
  const t = all.mf;
  return (
    <form action={saveMaker} className="space-y-6">
      <input type="hidden" name="id" value={m?.id ?? ""} />

      <section className="card space-y-4 p-6">
        <h2 className="text-lg font-black">{t.publicInfo}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <F label={t.name} name="name" value={m?.name} required />
          <F label={t.slug} name="slug" value={m?.slug} hint={t.slugHint} />
          <F label={t.tagline} name="tagline" value={m?.tagline} />
          <F label={t.website} name="websiteUrl" value={m?.websiteUrl} hint={t.websiteHint} />
          <F label={t.phone} name="phone" value={m?.phone} />
          <F label={t.email} name="email" value={m?.email} type="email" />
          <F label={t.address} name="address" value={m?.address} />
          <F label={t.serviceAreas} name="serviceAreas" value={m?.serviceAreas} />
        </div>
        <F label={t.description} name="description" value={m?.description} area rows={5} />
        <div className="grid gap-4 sm:grid-cols-2">
          <F label={t.specialties} name="specialties" value={m?.specialties.join("\n")} area />
          <F label={t.strengths} name="strengths" value={m?.strengths.join("\n")} area />
          <F label={t.warranty} name="warranty" value={m?.warranty} />
          <F label={t.afterSales} name="afterSales" value={m?.afterSales} />
          <F label={t.leadTime} name="leadTime" value={m?.leadTime} />
          <F label={t.color} name="color" value={m?.color ?? "#270000"} type="color" />
        </div>
        <F label={t.references} name="references" value={m?.references} area />
        <div className="grid items-end gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="logo">{t.logo}</label>
            <input id="logo" name="logo" type="file" accept="image/jpeg,image/png,image/webp" className="input" />
          </div>
          {m?.logoUrl && (
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.logoUrl} alt={t.currentLogo} className="h-14 rounded-lg border bg-white object-contain p-1" />
              <Check label={t.removeLogo} name="removeLogo" />
            </div>
          )}
        </div>
        <Check label={t.sponsored} name="sponsored" checked={m?.sponsored} />
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="text-lg font-black">{t.privateContact}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <F label={t.contactName} name="contactName" value={m?.contactName} />
          <F label={t.contactEmail} name="contactEmail" value={m?.contactEmail} type="email" />
          <F label={t.contactPhone} name="contactPhone" value={m?.contactPhone} />
        </div>
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="text-lg font-black">{t.business}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <F label={t.cpc} name="cpcYen" value={m?.cpcYen ?? 0} type="number" hint={t.cpcHint} />
          <F label={t.leadPrice} name="leadPriceYen" value={m?.leadPriceYen ?? 0} type="number" hint={t.leadPriceHint} />
        </div>
        <F label={t.notes} name="adminNotes" value={m?.adminNotes} area />
      </section>

      <button className="btn-primary">{all.common.save}</button>
    </form>
  );
}
