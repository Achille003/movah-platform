import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Search, Scale, Calculator, Handshake, Compass, ShieldCheck, Users, Target } from "lucide-react";
import { manufacturers, products, usages, categories } from "@/data/catalog";
import ProductCard from "@/components/ProductCard";
import HouseVisual from "@/components/HouseVisual";
import AdSlot from "@/components/AdSlot";
import { team } from "@/data/team";

const services = [
  { icon: Compass, title: "発見", text: "より幅広いモバイルライフの可能性を探ってみましょう。用途・予算・サイズからまとめて検索。" },
  { icon: Scale, title: "比較する", text: "住宅とメーカーの違いを理解する。最大4件を並べて、仕様と強みを一目で比較。" },
  { icon: Calculator, title: "選択する", text: "関連情報と個々のニーズに基づいて意思決定。総額の目安もシミュレーション。" },
  { icon: Handshake, title: "接続", text: "製造業者やサービスプロバイダーとつながる。まとめて資料請求・見積もり依頼。" },
];

export default function Home() {
  const popular = products.filter((p) => p.popular).slice(0, 3);
  const latest = products.filter((p) => p.isNew).slice(0, 3);
  const featured = [...manufacturers].sort((a, b) => Number(b.sponsored) - Number(a.sponsored)).slice(0, 4);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-movah-burgundy text-white">
        <div className="pattern-diagonal absolute inset-0" aria-hidden />
        <Image
          src="/logo-white.png"
          alt=""
          width={916}
          height={640}
          className="pointer-events-none absolute -right-24 -bottom-16 w-[560px] max-w-none opacity-[0.07]"
          aria-hidden
        />
        <div className="container-movah relative grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="eyebrow">HOME IN MOTION ・ 動く家</p>
            <h1 className="mt-4 text-4xl leading-tight font-black sm:text-5xl lg:text-6xl">
              あなたの空間。
              <br />
              <span className="text-movah-red">あなたの可能性。</span>
            </h1>
            <p className="mt-5 max-w-lg text-white/80">
              MOVAHは、人々に新たな暮らしの可能性を提供し、
              モバイルホームの発見と選択のプロセスをよりシンプルで身近なものにします。
            </p>

            <form action="/products" className="mt-8 flex max-w-xl rounded-full bg-white p-1.5 shadow-xl">
              <Search className="my-auto ml-4 size-5 shrink-0 text-movah-wine/50" />
              <input
                name="q"
                placeholder="モデル・メーカーを検索"
                className="min-w-0 flex-1 bg-transparent px-3 text-movah-burgundy outline-none"
              />
              <button className="btn-primary">検索</button>
            </form>

            <div className="mt-6 flex flex-wrap gap-2">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/products?category=${c.id}`}
                  className="rounded-full border border-white/30 px-4 py-1.5 text-sm hover:bg-white/10"
                >
                  {c.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="relative hidden lg:block">
            <HouseVisual category="trailer" color="#270000" className="aspect-[4/3] rounded-3xl" />
            <div className="absolute -bottom-6 -left-6 rounded-2xl bg-white p-5 text-movah-burgundy shadow-xl">
              <p className="text-3xl font-black">{products.length}</p>
              <p className="text-xs font-bold">掲載モデル</p>
            </div>
            <div className="absolute -top-6 -right-4 rounded-2xl bg-movah-red p-5 text-white shadow-xl">
              <p className="text-3xl font-black">{manufacturers.length}</p>
              <p className="text-xs font-bold">掲載メーカー</p>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="container-movah py-20">
        <div className="text-center">
          <p className="eyebrow">OUR SERVICES</p>
          <h2 className="section-title mt-2">MOVAHでできること</h2>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => (
            <div key={s.title} className="card p-6 transition hover:shadow-lg">
              <div className="flex items-center justify-between">
                <span className="grid size-12 place-items-center rounded-2xl bg-movah-burgundy text-movah-red">
                  <s.icon className="size-6" />
                </span>
                <span className="text-4xl font-black text-movah-rose">0{i + 1}</span>
              </div>
              <h3 className="mt-4 text-xl font-black">{s.title}</h3>
              <p className="mt-2 text-sm text-movah-wine/70">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* USAGES */}
      <section className="bg-white py-20">
        <div className="container-movah">
          <p className="eyebrow">USAGE</p>
          <h2 className="section-title mt-2">用途から探す</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
            {usages.map((u) => (
              <Link
                key={u.id}
                href={`/products?usage=${u.id}`}
                className="flex flex-col items-center gap-2 rounded-2xl border bg-movah-cream p-5 text-center transition hover:border-movah-burgundy hover:bg-movah-rose"
              >
                <span className="text-3xl">{u.icon}</span>
                <span className="text-xs font-bold">{u.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* POPULAR */}
      <section className="container-movah py-20">
        <div className="flex items-end justify-between">
          <div>
            <p className="eyebrow">POPULAR</p>
            <h2 className="section-title mt-2">人気・おすすめのモデル</h2>
          </div>
          <Link href="/products" className="hidden items-center gap-1 text-sm font-bold hover:underline sm:flex">
            すべて見る <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <div className="container-movah">
        <AdSlot />
      </div>

      {/* NEW */}
      <section className="container-movah py-20">
        <p className="eyebrow">NEW ARRIVALS</p>
        <h2 className="section-title mt-2">新着モデル</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* COMPARE CTA */}
      <section className="container-movah">
        <div className="grid items-center gap-8 overflow-hidden rounded-3xl bg-movah-rose p-8 sm:p-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow">COMPARE</p>
            <h2 className="section-title mt-2">仕様もメーカーの強みも、並べて比べる。</h2>
            <p className="mt-4 text-movah-wine/80">
              価格・サイズ・断熱・素材・保証・対応エリアなど、気になるモデルを最大4件まで比較。
              「違いのある項目だけ表示」で、選ぶポイントがすぐに分かります。
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/products" className="btn-primary">
                比較するモデルを選ぶ <ArrowRight className="size-4" />
              </Link>
              <Link href="/simulator" className="btn-outline">
                費用をシミュレーション
              </Link>
            </div>
          </div>
          <div className="card overflow-hidden text-sm">
            <div className="grid grid-cols-3 bg-movah-burgundy font-bold text-white">
              <div className="p-3">項目</div>
              <div className="p-3">モデルA</div>
              <div className="p-3">モデルB</div>
            </div>
            {[
              ["価格", "442万円", "551万円"],
              ["面積", "6.51 m²", "5.21 m²"],
              ["重量", "2,300 kg", "660 kg"],
              ["免許", "牽引免許", "軽自動車OK"],
            ].map((r) => (
              <div key={r[0]} className="grid grid-cols-3 border-t">
                <div className="bg-movah-rose/50 p-3 font-bold">{r[0]}</div>
                <div className="p-3">{r[1]}</div>
                <div className="p-3">{r[2]}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MANUFACTURERS */}
      <section className="container-movah py-20">
        <div className="flex items-end justify-between">
          <div>
            <p className="eyebrow">MANUFACTURERS</p>
            <h2 className="section-title mt-2">注目のメーカー</h2>
          </div>
          <Link href="/manufacturers" className="flex items-center gap-1 text-sm font-bold hover:underline">
            メーカー一覧 <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((m) => (
            <Link key={m.id} href={`/manufacturers/${m.id}`} className="card relative p-6 transition hover:shadow-lg">
              {m.sponsored && (
                <span className="absolute top-4 right-4 rounded-full bg-movah-burgundy px-2 py-0.5 text-[10px] font-bold text-white">
                  PR
                </span>
              )}
              <span
                className="grid size-14 place-items-center rounded-2xl text-xl font-black text-white"
                style={{ background: m.color }}
              >
                {m.name.slice(0, 1)}
              </span>
              <h3 className="mt-4 font-black">{m.name}</h3>
              <p className="mt-1 text-sm text-movah-wine/70">{m.tagline}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* VISION */}
      <section className="bg-movah-burgundy py-20 text-white">
        <div className="container-movah grid gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow">OUR VISION</p>
            <h2 className="section-title mt-2">移動できる住まいを、もっと身近に。</h2>
            <p className="mt-5 text-white/80">
              モバイルホームの発見と取得から、設置、管理、転売、そして将来の再利用に至るまで、
              モバイルホームに関わるあらゆる段階をサポートする、連携したエコシステムを構築します。
            </p>
          </div>
          <ol className="space-y-4">
            {[
              { icon: Target, step: "STEP 1", title: "比較・掲載・広告プラットフォーム", text: "メーカー・製品情報の集約と比較、見積もり依頼。" },
              { icon: ShieldCheck, step: "STEP 2", title: "購入・輸送・設置・管理サービス", text: "購入サポート、輸送、設置、保証、オーナー管理、売却。" },
              { icon: Users, step: "STEP 3", title: "再利用と地域貢献のエコシステム", text: "レンタル・シェア、文化交流、災害時の支援ネットワーク。" },
            ].map((s) => (
              <li key={s.step} className="flex gap-4 rounded-2xl bg-white/5 p-5">
                <s.icon className="size-6 shrink-0 text-movah-red" />
                <div>
                  <p className="text-xs font-bold text-movah-red">{s.step}</p>
                  <p className="font-black">{s.title}</p>
                  <p className="text-sm text-white/70">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* TEAM */}
      <section className="container-movah py-20">
        <div className="text-center">
          <p className="eyebrow">TEAM</p>
          <h2 className="section-title mt-2">MOVAHチーム</h2>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((t) => (
            <div key={t.role} className="card p-6 text-center">
              <span className="mx-auto grid size-20 place-items-center rounded-full bg-movah-rose text-2xl font-black">
                {t.initials}
              </span>
              <p className="mt-4 font-black">{t.name}</p>
              <p className="text-sm font-bold text-movah-wine/60">{t.role}</p>
              <p className="mt-2 text-sm text-movah-wine/70">{t.bio}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CONTACT CTA */}
      <section className="container-movah">
        <div className="card flex flex-col items-center gap-6 p-10 text-center sm:p-14">
          <h2 className="section-title">ご質問・掲載のご相談はお気軽に</h2>
          <p className="max-w-2xl text-movah-wine/70">
            モバイルハウスをお探しの方も、掲載・広告をご検討中のメーカー様も、MOVAHチームがサポートします。
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="btn-primary">
              お問い合わせ <ArrowRight className="size-4" />
            </Link>
            <Link href="/contact?type=ad" className="btn-outline">
              広告掲載について
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
