import type { Metadata } from "next";
import Link from "next/link";
import { WifiOff } from "lucide-react";

export const metadata: Metadata = { title: "オフライン" };

export default function OfflinePage() {
  return (
    <div className="container-movah flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <span className="grid size-20 place-items-center rounded-full bg-movah-rose">
        <WifiOff className="size-9 text-movah-red" />
      </span>
      <h1 className="mt-6 text-2xl font-black">オフラインです</h1>
      <p className="mt-2 max-w-md text-movah-wine">
        このページはまだ保存されていません。インターネットに接続すると表示できます。
        一度表示したページや、メーカー・製品情報はオフラインでも閲覧できます。
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/products" className="btn-primary">
          製品一覧へ
        </Link>
        <Link href="/manufacturers" className="btn-outline">
          メーカー一覧へ
        </Link>
      </div>
    </div>
  );
}
