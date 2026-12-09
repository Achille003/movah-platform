import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Lock } from "lucide-react";
import { getAdmin } from "@/lib/auth";
import Logo from "@/components/Logo";
import LangSwitch from "../LangSwitch";
import { getT } from "../i18n";
import LoginForm from "./LoginForm";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).t.login.pageTitle };
}

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  const { t, locale } = await getT();
  return (
    <div lang={locale} className="flex min-h-screen items-center justify-center p-4">
      <div className="card w-full max-w-sm p-8">
        <div className="flex items-start justify-between gap-3">
          <Logo size={40} />
          <LangSwitch current={locale} label={t.nav.language} />
        </div>
        <h1 className="mt-6 flex items-center gap-2 text-xl font-black">
          <Lock className="size-5 text-movah-red" /> {t.login.title}
        </h1>
        <p className="mt-1 mb-6 text-sm text-movah-wine/70">{t.login.restricted}</p>
        <LoginForm labels={t.login} />
      </div>
    </div>
  );
}
