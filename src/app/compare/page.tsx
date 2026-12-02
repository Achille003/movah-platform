import type { Metadata } from "next";
import CompareTable from "./CompareTable";
import PageHero from "@/components/PageHero";

export const metadata: Metadata = { title: "Compare / 比較する" };

export default function ComparePage() {
  return (
    <>
      <PageHero eyebrow="COMPARE" title="compare.title" lead="compare.lead" />
      <CompareTable />
    </>
  );
}
