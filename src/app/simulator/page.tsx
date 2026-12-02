import type { Metadata } from "next";
import Simulator from "./Simulator";
import PageHero from "@/components/PageHero";

export const metadata: Metadata = { title: "Simulator / 費用シミュレーター" };

export default async function SimulatorPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const product = typeof sp.product === "string" ? sp.product : "";
  return (
    <>
      <PageHero eyebrow="SIMULATOR" title="simulator.title" lead="simulator.lead" />
      <Simulator initialProduct={product} />
    </>
  );
}
