import type { Metadata } from "next";
import CompareTable from "./CompareTable";

export const metadata: Metadata = { title: "比較する" };

export default function ComparePage() {
  return (
    <>
      <section className="bg-movah-burgundy py-12 text-white">
        <div className="container-movah">
          <p className="eyebrow !text-movah-red">COMPARE</p>
          <h1 className="mt-2 text-3xl font-black sm:text-4xl">モデル・メーカー比較</h1>
          <p className="mt-2 text-white/70">住まいの仕様と、メーカーの強み・保証・対応エリアを並べて比較できます。</p>
        </div>
      </section>
      <CompareTable />
    </>
  );
}
