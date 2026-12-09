import type { Product } from "@/generated/prisma/client";
import { categories, usages } from "@/data/catalog";
import ja from "@/i18n/messages/ja";
import { saveProduct } from "./actions";
import { getT } from "./i18n";
import { Check, F } from "./ui";

/** Formulaire modèle (création et modification). */
export default async function ProductForm({ p, manufacturerId }: { p?: Product; manufacturerId: string }) {
  const { t: all, locale, categories: catNames, usages: usageNames } = await getT();
  const t = all.pf;
  // Nom japonais à côté de la traduction : c'est lui qui s'affiche sur le site.
  const both = (local: string, jp: string) => (locale === "ja" ? jp : `${local} — ${jp}`);
  return (
    <form action={saveProduct} className="space-y-6">
      <input type="hidden" name="id" value={p?.id ?? ""} />
      <input type="hidden" name="manufacturerId" value={manufacturerId} />

      <section className="card space-y-4 p-6">
        <h2 className="text-lg font-black">{t.general}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <F label={t.name} name="name" value={p?.name} required />
          <F label={all.mf.slug} name="slug" value={p?.slug} hint={t.slugHint} />
          <div>
            <label className="label" htmlFor="category">
              {t.category}
            </label>
            <select id="category" name="category" defaultValue={p?.category ?? "trailer"} className="input">
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {both(catNames[c.id], ja.categories[c.id])}
                </option>
              ))}
            </select>
          </div>
          <F label={t.sortOrder} name="sortOrder" value={p?.sortOrder ?? 0} type="number" />
          <F label={t.price} name="priceYen" value={p?.priceYen} type="number" />
          <F label={t.priceNote} name="priceNote" value={p?.priceNote} hint={t.priceNoteHint} />
        </div>
        <div>
          <p className="label">{t.usages}</p>
          <div className="flex flex-wrap gap-2">
            {usages.map((u) => (
              <label key={u.id} className="flex items-center gap-2 rounded-full border bg-white px-3 py-1.5 text-sm has-checked:border-movah-burgundy has-checked:bg-movah-rose">
                <input type="checkbox" name="usages" value={u.id} defaultChecked={p?.usages.includes(u.id)} className="accent-movah-burgundy" />
                {u.icon} {both(usageNames[u.id], ja.usages[u.id])}
              </label>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-6">
          <Check label={t.popular} name="popular" checked={p?.popular} />
          <Check label={t.isNew} name="isNew" checked={p?.isNew} />
          <Check label={t.sponsored} name="sponsored" checked={p?.sponsored} />
        </div>
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="text-lg font-black">{t.specs}</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          <F label={t.length} name="lengthCm" value={p?.lengthCm} type="number" />
          <F label={t.width} name="widthCm" value={p?.widthCm} type="number" />
          <F label={t.height} name="heightCm" value={p?.heightCm} type="number" />
          <F label={t.area} name="areaM2" value={p?.areaM2} type="number" />
          <F label={t.weight} name="weightKg" value={p?.weightKg} type="number" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <F label={t.chassis} name="chassis" value={p?.chassis} />
          <F label={t.materials} name="materials" value={p?.materials} />
          <F label={t.insulation} name="insulation" value={p?.insulation} />
          <F label={t.layout} name="layout" value={p?.layout} />
          <F label={t.capacity} name="capacity" value={p?.capacity} />
          <F label={all.mf.warranty} name="warranty" value={p?.warranty} />
          <F label={t.license} name="license" value={p?.license} hint={t.licenseHint} />
          <F label={t.registration} name="registration" value={p?.registration} />
          <F label={t.utilities} name="utilities" value={p?.utilities} area />
          <F label={t.installation} name="installation" value={p?.installation} area />
          <F label={t.delivery} name="delivery" value={p?.delivery} area />
          <F label={t.customization} name="customization" value={p?.customization} area />
        </div>
        <F label={t.features} name="features" value={p?.features.join("\n")} area rows={4} />
        <F label={t.sourceUrl} name="sourceUrl" value={p?.sourceUrl} />
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="text-lg font-black">{t.media}</h2>
        {p && p.images.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {p.images.map((src) => (
              <label key={src} className="block rounded-xl border bg-white p-2 text-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="aspect-[4/3] w-full rounded-lg object-cover" />
                <span className="mt-1 flex items-center gap-1">
                  <input type="checkbox" name="removeImage" value={src} className="accent-red-700" /> {t.remove}
                </span>
              </label>
            ))}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="photos">
              {t.addPhotos}
            </label>
            <input id="photos" name="photos" type="file" multiple accept="image/jpeg,image/png,image/webp" className="input" />
          </div>
          <div>
            <label className="label" htmlFor="plan">
              {t.plan}
            </label>
            <input id="plan" name="plan" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="input" />
            {p?.floorPlanUrl && (
              <p className="mt-2 flex items-center gap-3 text-xs">
                <a href={p.floorPlanUrl} target="_blank" rel="noopener noreferrer" className="underline">
                  {t.currentPlan}
                </a>
                <Check label={t.remove} name="removePlan" />
              </p>
            )}
          </div>
        </div>
      </section>

      <button className="btn-primary">{all.common.save}</button>
    </form>
  );
}
