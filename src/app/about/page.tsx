import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Eye, Heart, Lightbulb } from "lucide-react";
import { team } from "@/data/team";

export const metadata: Metadata = { title: "MOVAHについて" };

const values = [
  { icon: Eye, title: "透明性", text: "スポンサー掲載は必ず「PR」と明示。登録されていない情報は推測せず「未登録」と表示します。" },
  { icon: Lightbulb, title: "わかりやすさ", text: "専門的な仕様も、並べて比べられる形で整理してお届けします。" },
  { icon: Heart, title: "つながり", text: "利用者・メーカー・地域をつなぎ、モバイルハウスの新しい使い方を広げます。" },
];

const roadmap = [
  { step: "STEP 1", title: "比較・掲載・広告プラットフォーム", items: ["メーカー・製品の掲載", "検索・比較機能", "費用シミュレーター", "見積もり依頼", "広告・スポンサー掲載", "AIアシスタント"] },
  { step: "STEP 2", title: "サービス・管理プラットフォーム", items: ["購入サポート", "輸送・設置", "保証・ユニット管理", "オーナー管理", "売却・リセール"] },
  { step: "STEP 3", title: "再利用・社会貢献エコシステム", items: ["レンタル・シェア", "再利用", "文化交流スペース・イベント", "災害時の支援ネットワーク"] },
];

export default function AboutPage() {
  return (
    <>
      <section className="bg-movah-burgundy py-20 text-white">
        <div className="container-movah max-w-4xl text-center">
          <p className="eyebrow !text-movah-red">ABOUT MOVAH</p>
          <h1 className="mt-3 text-4xl font-black sm:text-5xl">移動できる住まいの、すべてをひとつに。</h1>
          <p className="mx-auto mt-6 max-w-2xl text-white/80">
            MOVAHは、トレーラーハウス・モバイルハウスに特化した比較・検索・マッチングプラットフォームです。
            メーカーや販売会社、モデルの情報を集約し、利用者が自分に合った住まいを安心して選べる環境をつくります。
          </p>
        </div>
      </section>

      <section className="container-movah py-20">
        <div className="grid gap-6 md:grid-cols-3">
          {values.map((v) => (
            <div key={v.title} className="card p-8">
              <v.icon className="size-8 text-movah-wine" />
              <h2 className="mt-4 text-xl font-black">{v.title}</h2>
              <p className="mt-2 text-sm text-movah-wine/70">{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="container-movah">
          <p className="eyebrow">ROADMAP</p>
          <h2 className="section-title mt-2">3つのステップで広がるMOVAH</h2>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {roadmap.map((r, i) => (
              <div key={r.step} className={`rounded-3xl p-8 ${i === 0 ? "bg-movah-burgundy text-white" : "border bg-movah-cream"}`}>
                <p className={`text-sm font-black ${i === 0 ? "text-movah-red" : "text-movah-wine/60"}`}>
                  {r.step} {i === 0 && "｜現在"}
                </p>
                <h3 className="mt-2 text-xl font-black">{r.title}</h3>
                <ul className="mt-4 space-y-1.5 text-sm">
                  {r.items.map((it) => (
                    <li key={it}>・{it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-movah py-20">
        <p className="eyebrow">TEAM</p>
        <h2 className="section-title mt-2">チーム紹介</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((t) => (
            <div key={t.role} className="card p-6 text-center">
              <span className="mx-auto grid size-20 place-items-center rounded-full bg-movah-rose text-2xl font-black">{t.initials}</span>
              <p className="mt-4 font-black">{t.name}</p>
              <p className="text-sm font-bold text-movah-wine/60">{t.role}</p>
              <p className="mt-2 text-sm text-movah-wine/70">{t.bio}</p>
            </div>
          ))}
        </div>
        <div className="mt-12 text-center">
          <Link href="/contact" className="btn-primary">
            お問い合わせ <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
