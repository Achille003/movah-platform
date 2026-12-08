import type { Manufacturer } from "@/generated/prisma/client";
import { saveMaker } from "./actions";
import { Check, F } from "./ui";

/** Formulaire constructeur (création et modification). */
export default function MakerForm({ m }: { m?: Manufacturer }) {
  return (
    <form action={saveMaker} className="space-y-6">
      <input type="hidden" name="id" value={m?.id ?? ""} />

      <section className="card space-y-4 p-6">
        <h2 className="text-lg font-black">Informations publiques</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Nom" name="name" value={m?.name} required />
          <F label="Adresse de la page (slug)" name="slug" value={m?.slug} hint="Lettres, chiffres et tirets. Ex. : toei → /manufacturers/toei" />
          <F label="Accroche" name="tagline" value={m?.tagline} />
          <F label="Site officiel" name="websiteUrl" value={m?.websiteUrl} hint="https:// ajouté automatiquement si absent" />
          <F label="Téléphone (public)" name="phone" value={m?.phone} />
          <F label="E-mail (public)" name="email" value={m?.email} type="email" />
          <F label="Adresse" name="address" value={m?.address} />
          <F label="Zones desservies" name="serviceAreas" value={m?.serviceAreas} />
        </div>
        <F label="Présentation" name="description" value={m?.description} area rows={5} />
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Spécialités (une par ligne ou séparées par 、)" name="specialties" value={m?.specialties.join("\n")} area />
          <F label="Points forts (un par ligne)" name="strengths" value={m?.strengths.join("\n")} area />
          <F label="Garantie" name="warranty" value={m?.warranty} />
          <F label="Service après-vente" name="afterSales" value={m?.afterSales} />
          <F label="Délai de fabrication" name="leadTime" value={m?.leadTime} />
          <F label="Couleur (sans logo)" name="color" value={m?.color ?? "#270000"} type="color" />
        </div>
        <F label="Références / réalisations" name="references" value={m?.references} area />
        <div className="grid items-end gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="logo">Logo (JPEG / PNG / WebP, 5 Mo max)</label>
            <input id="logo" name="logo" type="file" accept="image/jpeg,image/png,image/webp" className="input" />
          </div>
          {m?.logoUrl && (
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.logoUrl} alt="Logo actuel" className="h-14 rounded-lg border bg-white object-contain p-1" />
              <Check label="Retirer le logo" name="removeLogo" />
            </div>
          )}
        </div>
        <Check label="Contenu sponsorisé (badge PR, remonte en tête de liste)" name="sponsored" checked={m?.sponsored} />
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="text-lg font-black">Contact privé (reçoit les demandes des visiteurs)</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <F label="Nom du contact" name="contactName" value={m?.contactName} />
          <F label="E-mail de réception des demandes" name="contactEmail" value={m?.contactEmail} type="email" />
          <F label="Téléphone du contact" name="contactPhone" value={m?.contactPhone} />
        </div>
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="text-lg font-black">Modèle économique</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Prix par clic facturable (¥)" name="cpcYen" value={m?.cpcYen ?? 0} type="number" hint="Vue de la page constructeur ou d'un modèle, clic vers son site ou son téléphone." />
          <F label="Prix par demande de contact (¥)" name="leadPriceYen" value={m?.leadPriceYen ?? 0} type="number" hint="Chaque demande envoyée à ce constructeur." />
        </div>
        <F label="Notes internes (jamais affichées)" name="adminNotes" value={m?.adminNotes} area />
      </section>

      <button className="btn-primary">Enregistrer</button>
    </form>
  );
}
