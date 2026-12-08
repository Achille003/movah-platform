import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import ProductForm from "../../../ProductForm";
import { Flash, PageTitle } from "../../../ui";

export const metadata: Metadata = { title: "Nouveau modèle" };

export default async function NewProductPage({ searchParams }: { searchParams: Promise<{ maker?: string; ok?: string; error?: string }> }) {
  const sp = await searchParams;
  const maker = sp.maker ? await prisma.manufacturer.findUnique({ where: { id: sp.maker }, select: { id: true, name: true } }) : null;
  if (!maker) notFound();
  return (
    <>
      <Link href={`/admin/makers/${maker.id}`} className="mb-4 inline-flex items-center gap-1 text-sm font-bold hover:underline">
        <ArrowLeft className="size-4" /> {maker.name}
      </Link>
      <PageTitle title={`Nouveau modèle — ${maker.name}`} />
      <Flash sp={sp} />
      <p className="mb-6 text-sm text-movah-wine/70">Il sera créé « en attente » : publiez-le quand la fiche est complète.</p>
      <ProductForm manufacturerId={maker.id} />
    </>
  );
}
