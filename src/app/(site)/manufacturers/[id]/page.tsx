import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCatalog, getPublishedMaker } from "@/lib/catalog-server";
import MakerDetail from "./MakerDetail";
import TrackView from "@/components/TrackView";

export async function generateStaticParams() {
  return (await getCatalog()).manufacturers.map((m) => ({ id: m.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const m = await getPublishedMaker((await params).id);
  return { title: m?.name ?? "MOVAH" };
}

export default async function ManufacturerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await getPublishedMaker(id))) notFound();
  return (
    <>
      <TrackView type="MAKER_VIEW" maker={id} />
      <MakerDetail id={id} />
    </>
  );
}
