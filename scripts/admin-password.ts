// Crée le compte admin dans Supabase Auth, ou change son mot de passe.
// Usage : npm run admin:password -- admin@movah.jp "NouveauMotDePasseTrèsLong"
//         (sans mot de passe : un mot de passe aléatoire est généré et affiché une seule fois)
import "dotenv/config";
import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const [email = "admin@movah.jp", given] = process.argv.slice(2);
const password = given ?? randomBytes(12).toString("base64url");
if (password.length < 12) throw new Error("Mot de passe : 12 caractères minimum.");

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function main() {
  const { data: list, error: listError } = await sb.auth.admin.listUsers({ perPage: 1000 });
  if (listError) throw listError;
  const existing = list.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  const { error } = existing
    ? await sb.auth.admin.updateUserById(existing.id, { password, email_confirm: true })
    : await sb.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw error;
  console.log(`✔ Compte ${existing ? "mis à jour" : "créé"} : ${email}`);
  if (!given) console.log(`Mot de passe généré (à changer dans /admin/compte) : ${password}`);
  if (!(process.env.ADMIN_EMAILS ?? "").toLowerCase().split(",").map((s) => s.trim()).includes(email.toLowerCase()))
    console.log(`⚠ Ajoutez ${email} à ADMIN_EMAILS dans .env pour autoriser l'accès au tableau de bord.`);
}
main().catch((e) => {
  console.error("✘", e.message ?? e);
  process.exit(1);
});
