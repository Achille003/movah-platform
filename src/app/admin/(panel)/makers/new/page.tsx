import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import MakerForm from "../../../MakerForm";
import { Flash, PageTitle } from "../../../ui";
import { getT } from "../../../i18n";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).t.maker.newTitle };
}

export default async function NewMakerPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const { t } = await getT();
  return (
    <>
      <Link href="/admin/makers" className="mb-4 inline-flex items-center gap-1 text-sm font-bold hover:underline">
        <ArrowLeft className="size-4" /> {t.nav.makers}
      </Link>
      <PageTitle title={t.maker.newTitle} />
      <Flash sp={await searchParams} />
      <p className="mb-6 text-sm text-movah-wine/70">{t.common.createdPending}</p>
      <MakerForm />
    </>
  );
}
