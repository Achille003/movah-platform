import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Lock } from "lucide-react";
import { getAdmin } from "@/lib/auth";
import Logo from "@/components/Logo";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Connexion" };

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="card w-full max-w-sm p-8">
        <Logo size={40} />
        <h1 className="mt-6 flex items-center gap-2 text-xl font-black">
          <Lock className="size-5 text-movah-red" /> Tableau de bord
        </h1>
        <p className="mt-1 mb-6 text-sm text-movah-wine/70">Accès réservé à l&apos;équipe MOVAH.</p>
        <LoginForm />
      </div>
    </div>
  );
}
