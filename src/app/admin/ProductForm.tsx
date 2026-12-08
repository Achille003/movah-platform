import type { Product } from "@/generated/prisma/client";
import { categories, usages } from "@/data/catalog";
import ja from "@/i18n/messages/ja";
import { saveProduct } from "./actions";
import { Check, F } from "./ui";

const CAT_FR: Record<string, string> = { trailer: "Trailer house", tiny: "Tiny house", unit: "Maison modulaire", cabin: "Cabane mobile" };

/** Formulaire modèle (création et modification). */
export default function ProductForm({ p, manufacturerId }: { p?: Product; manufacturerId: string }) {
  return (
    <form action={saveProduct} className="space-y-6">
      <input type="hidden" name="id" value={p?.id ?? ""} />
      <input type="hidden" name="manufacturerId" value={manufacturerId} />

      <section className="card space-y-4 p-6">
        <h2 className="text-lg font-black">Général</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Nom du modèle" name="name" value={p?.name} required />
          <F label="Adresse de la page (slug)" name="slug" value={p?.slug} hint="Ex. : toei-elmo → /products/toei-elmo" />
          <div>
            <label className="label" htmlFor="category">Catégorie</label>
            <select id="category" name="category" defaultValue={p?.category ?? "trailer"} className="input">
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {CAT_FR[c.id]} — {ja.categories[c.id]}
                </option>
              ))}
            </select>
          </div>
          <F label="Ordre d'affichage" name="sortOrder" value={p?.sortOrder ?? 0} type="number" />
          <F label="Prix (¥)" name="priceYen" value={p?.priceYen} type="number" />
          <F label="Conditions du prix" name="priceNote" value={p?.priceNote} hint="Ex. : 税込・輸送費別" />
        </div>
        <div>
          <p className="label">Usages</p>
          <div className="flex flex-wrap gap-2">
            {usages.map((u) => (
              <label key={u.id} className="flex items-center gap-2 rounded-full border bg-white px-3 py-1.5 text-sm has-checked:border-movah-burgundy has-checked:bg-movah-rose">
                <input type="checkbox" name="usages" value={u.id} defaultChecked={p?.usages.includes(u.id)} className="accent-movah-burgundy" />
                {u.icon} {ja.usages[u.id]}
              </label>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-6">
          <Check label="Populaire (accueil)" name="popular" checked={p?.popular} />
          <Check label="Nouveau (badge NEW)" name="isNew" checked={p?.isNew} />
          <Check label="Sponsorisé (badge PR)" name="sponsored" checked={p?.sponsored} />
        </div>
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="text-lg font-black">Caractéristiques</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          <F label="Longueur (cm)" name="lengthCm" value={p?.lengthCm} type="number" />
          <F label="Largeur (cm)" name="widthCm" value={p?.widthCm} type="number" />
          <F label="Hauteur (cm)" name="heightCm" value={p?.heightCm} type="number" />
          <F label="Surface (m²)" name="areaM2" value={p?.areaM2} type="number" />
          <F label="Poids (kg)" name="weightKg" value={p?.weightKg} type="number" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Châssis / structure" name="chassis" value={p?.chassis} />
          <F label="Matériaux" name="materials" value={p?.materials} />
          <F label="Isolation" name="insulation" value={p?.insulation} />
          <F label="Plan" name="layout" value={p?.layout} />
          <F label="Nombre de personnes" name="capacity" value={p?.capacity} />
          <F label="Garantie" name="warranty" value={p?.warranty} />
          <F label="Permis / remorquage" name="license" value={p?.license} hint="Le filtre « sans permis de remorquage » cherche 普通免許 ou 軽自動車." />
          <F label="Immatriculation (車検 / plaques)" name="registration" value={p?.registration} />
          <F label="Raccordements" name="utilities" value={p?.utilities} area />
          <F label="Installation" name="installation" value={p?.installation} area />
          <F label="Livraison / transport" name="delivery" value={p?.delivery} area />
          <F label="Personnalisation" name="customization" value={p?.customization} area />
        </div>
        <F label="Caractéristiques mises en avant (une par ligne)" name="features" value={p?.features.join("\n")} area rows={4} />
        <F label="Source de l'information (URL)" name="sourceUrl" value={p?.sourceUrl} />
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="text-lg font-black">Photos et plan</h2>
        {p && p.images.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {p.images.map((src) => (
              <label key={src} className="block rounded-xl border bg-white p-2 text-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="aspect-[4/3] w-full rounded-lg object-cover" />
                <span className="mt-1 flex items-center gap-1">
                  <input type="checkbox" name="removeImage" value={src} className="accent-red-700" /> Retirer
                </span>
              </label>
            ))}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="photos">Ajouter des photos (JPEG / PNG / WebP, 5 Mo max chacune)</label>
            <input id="photos" name="photos" type="file" multiple accept="image/jpeg,image/png,image/webp" className="input" />
          </div>
          <div>
            <label className="label" htmlFor="plan">Plan (image ou PDF)</label>
            <input id="plan" name="plan" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="input" />
            {p?.floorPlanUrl && (
              <p className="mt-2 flex items-center gap-3 text-xs">
                <a href={p.floorPlanUrl} target="_blank" rel="noopener noreferrer" className="underline">
                  Plan actuel
                </a>
                <Check label="Retirer" name="removePlan" />
              </p>
            )}
          </div>
        </div>
      </section>

      <button className="btn-primary">Enregistrer</button>
    </form>
  );
}
