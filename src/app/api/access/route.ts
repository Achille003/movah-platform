import { NextResponse } from "next/server";
import { ACCESS_COOKIE, accessCookie, accessToken, checkPassword, publicUrl } from "@/lib/site-access";

// Formulaire « ログイン » de la page Coming soon.
export async function POST(req: Request) {
  const form = await req.formData();
  const password = String(form.get("password") ?? "").slice(0, 200);
  if (!checkPassword(password)) {
    await new Promise((r) => setTimeout(r, 800)); // freine les essais en série
    return NextResponse.redirect(publicUrl(req.headers, "/?e=1", req.url), 303);
  }
  const res = NextResponse.redirect(publicUrl(req.headers, "/", req.url), 303);
  res.cookies.set(ACCESS_COOKIE, accessToken(), accessCookie);
  return res;
}
