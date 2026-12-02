import Link from "next/link";
import { navItems } from "@/data/nav";
import { categories } from "@/data/catalog";
import Logo from "./Logo";
import { InstallButton } from "./InstallPrompt";

export default function Footer() {
  return (
    <footer className="mt-20 bg-movah-burgundy text-white">
      <div className="container-movah grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light size={44} />
          <p className="mt-3 max-w-md text-sm text-white/70">
            トレーラーハウス・モバイルハウスを「探す・比べる・選ぶ・つながる」ための比較プラットフォーム。
            メーカーと利用者をつなぎ、移動できる暮らしの可能性を広げます。
          </p>
          <p className="mt-4 text-sm font-bold text-movah-red">もっと探求しよう。もっと良い選択をしよう。</p>
          <InstallButton className="mt-5" />
        </div>
        <div>
          <p className="mb-3 font-bold text-white">メニュー</p>
          <ul className="space-y-2 text-sm text-white/80">
            {navItems.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="hover:text-white">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-3 font-bold text-white">カテゴリー</p>
          <ul className="space-y-2 text-sm text-white/80">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/products?category=${c.id}`} className="hover:text-white">
                  {c.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/contact?type=ad" className="hover:text-white">
                広告掲載について
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/50">
        © {new Date().getFullYear()} MOVAH. 掲載価格は参考価格です。最新情報は各メーカーにご確認ください。
      </div>
    </footer>
  );
}
