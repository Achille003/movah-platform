import type { Metadata } from "next";
import Simulator from "./Simulator";

export const metadata: Metadata = { title: "費用シミュレーター" };

export default async function SimulatorPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const product = typeof sp.product === "string" ? sp.product : "";
  return (
    <>
      <section className="bg-movah-burgundy py-12 text-white">
        <div className="container-movah">
          <p className="eyebrow !text-movah-red">SIMULATOR</p>
          <h1 className="mt-2 text-3xl font-black sm:text-4xl">取得費用シミュレーター</h1>
          <p className="mt-2 text-white/70">本体価格に、輸送・設置・ライフライン接続などを加えた総額の目安を計算します。</p>
        </div>
      </section>
      <Simulator initialProduct={product} />
    </>
  );
}
