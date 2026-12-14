// Mode « Coming soon » : tant que COMING_SOON=1, les visiteurs voient seulement la page d'attente.
// L'équipe entre avec le mot de passe SITE_ACCESS_PASSWORD (petit lien « ログイン » de la page,
// ou lien direct https://www.movah.jp/?access=MOT_DE_PASSE). Les admins connectés passent aussi.
import { createHmac, timingSafeEqual } from "node:crypto";

export const ACCESS_COOKIE = "movah_access";
export const ACCESS_MAX_AGE = 90 * 24 * 3600; // 90 jours

export const comingSoon = () => process.env.COMING_SOON === "1";
// Espaces et guillemets autour de la valeur ignorés (erreur fréquente dans les panneaux d'hébergement).
const password = () => (process.env.SITE_ACCESS_PASSWORD ?? "").trim().replace(/^(["'])(.*)\1$/, "$2");

const same = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/** Valeur du cookie d'accès : change si le mot de passe change (les anciens accès tombent). */
export const accessToken = () => createHmac("sha256", process.env.SESSION_SECRET ?? "").update(`site-access:${password()}`).digest("base64url");

export const checkPassword = (input: string) => !!password() && same(input.trim(), password());
export const hasAccess = (token: string | undefined) => !!token && !!password() && same(token, accessToken());

/**
 * Adresse publique (https://www.movah.jp/…) pour les redirections.
 * Derrière l'hébergeur, l'URL vue par le serveur est interne (http://0.0.0.0:3000) :
 * on prend l'hôte transmis par le proxy (X-Forwarded-Host, puis Host).
 */
export function publicUrl(headers: Headers, path: string, internal: string) {
  const base = new URL(internal);
  const host = (headers.get("x-forwarded-host") ?? headers.get("host") ?? "").split(",")[0].trim();
  const proto = (headers.get("x-forwarded-proto") ?? "").split(",")[0].trim() || base.protocol.replace(":", "");
  const origin = host && !/^(0\.0\.0\.0|127\.0\.0\.1)(:|$)/.test(host) ? `${proto}://${host}` : base.origin;
  return new URL(path, origin);
}

export const accessCookie = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: ACCESS_MAX_AGE,
};
