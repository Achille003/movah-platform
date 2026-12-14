import type { Metadata } from "next";
import ProductExplorer from "./ProductExplorer";
import PageHero from "@/components/PageHero";

export const metadata: Metadata = { title: "Catalogue / トレーラーハウスを探す" };

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");

  return (
    <>
      <PageHero eyebrow="CATALOGUE" title="products.title" lead="products.lead" />
      <ProductExplorer
        key={JSON.stringify(sp)}
        initial={{
          q: one("q"),
          category: one("category"),
          usage: one("usage"),
          maker: one("maker"),
        }}
      />
    </>
  );
}
