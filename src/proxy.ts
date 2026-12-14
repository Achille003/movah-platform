import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, accessCookie, accessToken, checkPassword, comingSoon, hasAccess, publicUrl } from "@/lib/site-access";
import { ADMIN_COOKIE, verifySession } from "@/lib/auth";

// Pages toujours accessibles pendant le « Coming soon ».
// /partners reste ouvert : les constructeurs peuvent s'inscrire avant le lancement.
const OPEN = [/^\/coming-soon/, /^\/admin/, /^\/api\//, /^\/privacy/, /^\/partners/];

const isAdmin = (req: NextRequest) => {
  try {
    return !!verifySession(req.cookies.get(ADMIN_COOKIE)?.value);
  } catch {
    return false;
  }
};

export function proxy(req: NextRequest) {
  if (!comingSoon()) return NextResponse.next();
  const { pathname, searchParams } = req.nextUrl;

  // Lien d'accès direct : https://www.movah.jp/?access=MOT_DE_PASSE
  const code = searchParams.get("access");
  if (code !== null) {
    if (checkPassword(code)) {
      const rest = new URLSearchParams(searchParams);
      rest.delete("access");
      const qs = rest.toString();
      const res = NextResponse.redirect(publicUrl(req.headers, `${pathname}${qs ? `?${qs}` : ""}`, req.url));
      res.cookies.set(ACCESS_COOKIE, accessToken(), accessCookie);
      return res;
    }
    return NextResponse.redirect(publicUrl(req.headers, "/?e=1", req.url));
  }

  if (OPEN.some((r) => r.test(pathname))) return NextResponse.next();
  if (hasAccess(req.cookies.get(ACCESS_COOKIE)?.value) || isAdmin(req)) return NextResponse.next();

  // L'adresse reste www.movah.jp : la page d'attente s'affiche à la place de l'accueil.
  if (pathname === "/") return NextResponse.rewrite(new URL(`/coming-soon${req.nextUrl.search}`, req.url));
  return NextResponse.redirect(publicUrl(req.headers, "/", req.url));
}

export const config = {
  // Ni les fichiers du build, ni les images, polices, manifeste et service worker.
  matcher: ["/((?!_next/static|_next/image|.*\\.(?:png|jpe?g|svg|webp|ico|js|css|txt|xml|webmanifest|otf|woff2?)$).*)"],
};
