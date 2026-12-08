import { randomBytes } from "node:crypto";

/** « Snow Peak Inc. » -> « snow-peak-inc » ; texte sans lettres latines -> chaîne vide. */
export function slugify(s: string) {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

/** Slug unique : base lisible si possible, sinon préfixe + suffixe aléatoire. */
export async function uniqueSlug(base: string, prefix: string, exists: (slug: string) => Promise<boolean>) {
  const clean = slugify(base);
  if (clean && !(await exists(clean))) return clean;
  for (;;) {
    const candidate = `${clean || prefix}-${randomBytes(3).toString("hex")}`;
    if (!(await exists(candidate))) return candidate;
  }
}
