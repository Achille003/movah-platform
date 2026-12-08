import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCatalog, getPublishedProduct } from "@/lib/catalog-server";
import ProductDetail from "./ProductDetail";
import TrackView from "@/components/TrackView";

// Les modèles publiés plus tard (admin) sont générés à la première visite.
export async function generateStaticParams() {
  return (await getCatalog()).products.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = await getPublishedProduct((await params).id);
  return { title: p?.name ?? "MOVAH" };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await getPublishedProduct(id);
  if (!p) notFound();
  return (
    <>
      <TrackView type="PRODUCT_VIEW" maker={p.manufacturerId} product={p.id} />
      <ProductDetail id={id} />
    </>
  );
}
