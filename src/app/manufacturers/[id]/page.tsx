import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getManufacturer, manufacturers } from "@/data/catalog";
import MakerDetail from "./MakerDetail";

export function generateStaticParams() {
  return manufacturers.map((m) => ({ id: m.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const m = getManufacturer((await params).id);
  return { title: m?.name ?? "MOVAH" };
}

export default async function ManufacturerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!getManufacturer(id)) notFound();
  return <MakerDetail id={id} />;
}
