import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import MakerForm from "../../../MakerForm";
import { Flash, PageTitle } from "../../../ui";

export const metadata: Metadata = { title: "Nouveau constructeur" };

export default async function NewMakerPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  return (
    <>
      <Link href="/admin/makers" className="mb-4 inline-flex items-center gap-1 text-sm font-bold hover:underline">
        <ArrowLeft className="size-4" /> Constructeurs
      </Link>
      <PageTitle title="Nouveau constructeur" />
      <Flash sp={await searchParams} />
      <p className="mb-6 text-sm text-movah-wine/70">Il sera créé « en attente » : publiez-le quand la fiche est complète.</p>
      <MakerForm />
    </>
  );
}
