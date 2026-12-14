// Mode « Coming soon » : tant que COMING_SOON=1, les visiteurs voient seulement la page d'attente.
// L'équipe entre avec le mot de passe SITE_ACCESS_PASSWORD (petit lien « ログイン » de la page,
// ou lien direct https://www.movah.jp/?access=MOT_DE_PASSE). Les admins connectés passent aussi.
import { createHmac, timingSafeEqual } from "node:crypto";

export const ACCESS_COOKIE = "movah_access";
export const ACCESS_MAX_AGE = 90 * 24 * 3600; // 90 jours

export const comingSoon = () => process.env.COMING_SOON === "1";
const password = () => process.env.SITE_ACCESS_PASSWORD ?? "";

const same = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/** Valeur du cookie d'accès : change si le mot de passe change (les anciens accès tombent). */
export const accessToken = () => createHmac("sha256", process.env.SESSION_SECRET ?? "").update(`site-access:${password()}`).digest("base64url");

export const checkPassword = (input: string) => !!password() && same(input, password());
export const hasAccess = (token: string | undefined) => !!token && !!password() && same(token, accessToken());

export const accessCookie = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: ACCESS_MAX_AGE,
};
