import "server-only";
// Connexion au tableau de bord MOVAH.
// - Le mot de passe est vérifié par Supabase Auth (jamais stocké dans notre code ni dans notre base).
// - Seuls les e-mails listés dans ADMIN_EMAILS (.env) ont accès.
// - La session est un cookie httpOnly signé (HMAC-SHA256 avec SESSION_SECRET).
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

export const ADMIN_COOKIE = "movah_admin";
const MAX_AGE = 7 * 24 * 3600; // 7 jours

type Session = { email: string; uid: string; exp: number };

export const adminEmails = () =>
  (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET manquant ou trop court dans .env");
  return s;
}

const sign = (data: string) => createHmac("sha256", secret()).update(data).digest("base64url");

function encode(s: Session) {
  const data = Buffer.from(JSON.stringify(s)).toString("base64url");
  return `${data}.${sign(data)}`;
}

/** Vérifie un jeton de session ; renvoie null s'il est invalide, expiré ou si l'e-mail n'est plus autorisé. */
export function verifySession(token: string | undefined): Session | null {
  if (!token) return null;
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;
  const expected = Buffer.from(sign(data));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const s = JSON.parse(Buffer.from(data, "base64url").toString()) as Session;
    if (s.exp < Date.now() / 1000) return null;
    if (!adminEmails().includes(s.email.toLowerCase())) return null;
    return s;
  } catch {
    return null;
  }
}

export async function getAdmin() {
  return verifySession((await cookies()).get(ADMIN_COOKIE)?.value);
}

/** À appeler en tête de chaque page ET de chaque action de l'admin. */
export async function requireAdmin() {
  const s = await getAdmin();
  if (!s) redirect("/admin/login");
  return s;
}

const supabaseAnon = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

export const supabaseAdmin = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

/** Vérifie e-mail + mot de passe et ouvre la session. Erreur volontairement vague ("invalid"). */
export async function login(email: string, password: string): Promise<"invalid" | null> {
  const normalized = email.trim().toLowerCase();
  if (!adminEmails().includes(normalized)) return "invalid";
  const { data, error } = await supabaseAnon().auth.signInWithPassword({ email: normalized, password });
  if (error || !data.user) return "invalid";
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  (await cookies()).set(ADMIN_COOKIE, encode({ email: normalized, uid: data.user.id, exp }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
  return null;
}

export async function logout() {
  (await cookies()).delete(ADMIN_COOKIE);
}

/** Erreur : "short" (moins de 12 caractères), "wrong" (mot de passe actuel), ou message Supabase. */
export async function changePassword(
  session: Session,
  current: string,
  next: string,
): Promise<{ code: "short" | "wrong" } | { code: "supabase"; message: string } | null> {
  if (next.length < 12) return { code: "short" };
  const { error: wrong } = await supabaseAnon().auth.signInWithPassword({ email: session.email, password: current });
  if (wrong) return { code: "wrong" };
  const { error } = await supabaseAdmin().auth.admin.updateUserById(session.uid, { password: next });
  return error ? { code: "supabase", message: error.message } : null;
}
