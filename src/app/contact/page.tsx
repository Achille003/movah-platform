import type { Metadata } from "next";
import ContactForm from "./ContactForm";
import ContactAside from "./ContactAside";
import PageHero from "@/components/PageHero";

export const metadata: Metadata = { title: "Contact / お問い合わせ" };

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");

  return (
    <>
      <PageHero eyebrow="CONTACT" title="contact.title" lead="contact.lead" />
      <div className="container-movah grid gap-8 py-10 grid-cols-1 lg:grid-cols-[1fr_320px]">
        <ContactForm initialProduct={one("product")} initialMaker={one("maker")} initialType={one("type") === "ad" ? "ad" : "quote"} />
        <ContactAside />
      </div>
    </>
  );
}
