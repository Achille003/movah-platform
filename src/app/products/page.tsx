import type { Metadata } from "next";
import ProductExplorer from "./ProductExplorer";

export const metadata: Metadata = { title: "モバイルハウスを探す" };

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");

  return (
    <>
      <section className="bg-movah-burgundy py-12 text-white">
        <div className="container-movah">
          <p className="eyebrow !text-movah-red">CATALOGUE</p>
          <h1 className="mt-2 text-3xl font-black sm:text-4xl">モバイルハウスを探す</h1>
          <p className="mt-2 text-white/70">条件で絞り込み、気になるモデルを比較リストに追加しましょう。</p>
        </div>
      </section>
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
