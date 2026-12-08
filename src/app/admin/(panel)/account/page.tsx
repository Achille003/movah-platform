import type { Metadata } from "next";
import { requireAdmin, adminEmails } from "@/lib/auth";
import { changePasswordAction } from "../../actions";
import { Flash, PageTitle } from "../../ui";

export const metadata: Metadata = { title: "Mon compte" };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const admin = await requireAdmin();
  return (
    <>
      <PageTitle title="Mon compte" />
      <Flash sp={await searchParams} />
      <div className="grid gap-6 lg:grid-cols-2">
        <form action={changePasswordAction} className="card space-y-4 p-6">
          <h2 className="text-lg font-black">Changer le mot de passe</h2>
          <p className="text-sm text-movah-wine/70">Connecté en tant que {admin.email}.</p>
          {[
            ["current", "Mot de passe actuel", "current-password"],
            ["next", "Nouveau mot de passe (12 caractères minimum)", "new-password"],
            ["confirm", "Confirmer le nouveau mot de passe", "new-password"],
          ].map(([name, label, ac]) => (
            <div key={name}>
              <label className="label" htmlFor={name}>{label}</label>
              <input id={name} name={name} type="password" autoComplete={ac} required minLength={name === "current" ? 1 : 12} className="input" />
            </div>
          ))}
          <button className="btn-primary">Enregistrer</button>
        </form>
        <div className="card space-y-3 p-6 text-sm">
          <h2 className="text-lg font-black">Accès au tableau de bord</h2>
          <p>Adresses autorisées (variable <code>ADMIN_EMAILS</code> du fichier <code>.env</code>) :</p>
          <ul className="list-disc pl-5">
            {adminEmails().map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
          <p className="text-movah-wine/70">
            Pour ajouter quelqu&apos;un : ajoutez son e-mail à <code>ADMIN_EMAILS</code> (séparé par une virgule), puis créez son compte avec{" "}
            <code>npm run admin:password -- son@email.jp</code>.
          </p>
        </div>
      </div>
    </>
  );
}
