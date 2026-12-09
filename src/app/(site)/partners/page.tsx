import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import PartnerForm from "./PartnerForm";

export const metadata: Metadata = { title: "掲載のお申し込み / For manufacturers" };

export default function PartnersPage() {
  return (
    <>
      <PageHero eyebrow="FOR MANUFACTURERS" title="partners.title" lead="partners.lead" />
      <div className="container-movah max-w-4xl py-10">
        <PartnerForm />
      </div>
    </>
  );
}
