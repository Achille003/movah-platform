import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, accessCookie, accessToken, checkPassword, comingSoon, hasAccess } from "@/lib/site-access";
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
    const url = req.nextUrl.clone();
    url.searchParams.delete("access");
    if (checkPassword(code)) {
      const res = NextResponse.redirect(url);
      res.cookies.set(ACCESS_COOKIE, accessToken(), accessCookie);
      return res;
    }
    url.pathname = "/";
    url.search = "?e=1";
    return NextResponse.redirect(url);
  }

  if (OPEN.some((r) => r.test(pathname))) return NextResponse.next();
  if (hasAccess(req.cookies.get(ACCESS_COOKIE)?.value) || isAdmin(req)) return NextResponse.next();

  // L'adresse reste www.movah.jp : la page d'attente s'affiche à la place de l'accueil.
  if (pathname === "/") return NextResponse.rewrite(new URL(`/coming-soon${req.nextUrl.search}`, req.url));
  return NextResponse.redirect(new URL("/", req.url));
}

export const config = {
  // Ni les fichiers du build, ni les images, polices, manifeste et service worker.
  matcher: ["/((?!_next/static|_next/image|.*\\.(?:png|jpe?g|svg|webp|ico|js|css|txt|xml|webmanifest|otf|woff2?)$).*)"],
};
