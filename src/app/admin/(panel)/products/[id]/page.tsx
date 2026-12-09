import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import ProductForm from "../../../ProductForm";
import ConfirmButton from "../../../ConfirmButton";
import { deleteProduct, setProductStatus } from "../../../actions";
import { Flash, PageTitle, StatusBadge } from "../../../ui";
import { getT } from "../../../i18n";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).t.product.pageTitle };
}

export default async function ProductAdminPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const p = await prisma.product.findUnique({ where: { id: (await params).id }, include: { manufacturer: true } });
  if (!p) notFound();
  const visible = p.status === "PUBLISHED" && p.manufacturer.status === "PUBLISHED";
  const { t } = await getT();
  return (
    <>
      <Link href={`/admin/makers/${p.manufacturerId}`} className="mb-4 inline-flex items-center gap-1 text-sm font-bold hover:underline">
        <ArrowLeft className="size-4" /> {p.manufacturer.name}
      </Link>
      <PageTitle title={p.name}>
        <div className="flex items-center gap-2">
          <StatusBadge status={p.status} />
          {visible && (
            <Link href={`/products/${p.slug}`} target="_blank" className="flex items-center gap-1 text-sm underline">
              {t.common.viewOnSite} <ExternalLink className="size-3.5" />
            </Link>
          )}
        </div>
      </PageTitle>
      <Flash sp={await searchParams} />

      <section className="card mb-6 flex flex-wrap items-center gap-3 p-5">
        <p className="mr-auto text-sm">
          {visible
            ? t.common.visible
            : p.status === "PUBLISHED"
              ? t.product.makerHidden
              : t.common.notVisible}
        </p>
        {(["PUBLISHED", "HIDDEN"] as const)
          .filter((s) => s !== p.status)
          .map((s) => (
            <form key={s} action={setProductStatus}>
              <input type="hidden" name="id" value={p.id} />
              <input type="hidden" name="status" value={s} />
              <button className={s === "PUBLISHED" ? "btn-accent py-2!" : "btn-outline py-2!"}>{s === "PUBLISHED" ? t.common.publish : t.common.hideFromSite}</button>
            </form>
          ))}
        <form action={deleteProduct}>
          <input type="hidden" name="id" value={p.id} />
          <ConfirmButton message={t.product.confirmDelete(p.name)} className="text-sm text-red-700 underline">
            {t.common.delete}
          </ConfirmButton>
        </form>
      </section>

      <ProductForm p={p} manufacturerId={p.manufacturerId} />
    </>
  );
}
