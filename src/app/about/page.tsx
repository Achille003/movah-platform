import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Eye, Feather, Heart, Lightbulb, ShieldCheck, Target } from "lucide-react";
import { team } from "@/data/team";

export const metadata: Metadata = { title: "MOVAHについて" };

const values = [
  { icon: Feather, title: "自由", text: "多様なライフスタイルと住宅の可能性を支援する。" },
  { icon: Eye, title: "明瞭性", text: "複雑な意思決定をより理解しやすくする。" },
  { icon: ShieldCheck, title: "信頼", text: "透明性があり、情報に基づいた意思決定を促進する。スポンサー掲載は必ず「PR」と明示します。" },
  { icon: Lightbulb, title: "イノベーション", text: "デジタルツールを活用して、発見と比較のプロセスを改善する。" },
  { icon: Heart, title: "つながり", text: "顧客、製造業者、サービス提供者の間で有意義な関係を構築する。" },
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
          <p className="eyebrow">ABOUT MOVAH</p>
          <h1 className="mt-3 text-4xl font-black sm:text-5xl">M + ホーム + モーション = MOVAH</h1>
          <p className="mx-auto mt-6 max-w-2xl text-white/80">
            人々が自分のニーズに合った住宅やサービスを見つけ、比較し、つながることができるように支援することで、
            モバイルライフをより身近なものにする。それがMOVAHの目的です。
          </p>
        </div>
      </section>

      <section className="container-movah grid gap-6 pt-20 md:grid-cols-2">
        <div className="rounded-3xl bg-movah-burgundy p-8 text-white">
          <Target className="size-8 text-movah-red" />
          <h2 className="mt-4 text-xl font-black">ブランドミッション</h2>
          <p className="mt-2 text-white/80">
            製品情報、メーカー情報、価格比較、そして個別のサポートを統合した、アクセスしやすいデジタルプラットフォームを提供することで、移動式住宅の検索を簡素化する。
          </p>
        </div>
        <div className="rounded-3xl bg-movah-rose p-8">
          <Lightbulb className="size-8 text-movah-red" />
          <h2 className="mt-4 text-xl font-black">ブランドビジョン</h2>
          <p className="mt-2 text-movah-wine">
            モバイルホームの発見と取得から、設置、管理、転売、そして将来の再利用に至るまで、モバイルホームに関わるあらゆる段階をサポートする、連携したエコシステムを構築する。
          </p>
        </div>
      </section>

      <section className="container-movah py-20">
        <p className="eyebrow">VALUES</p>
        <h2 className="section-title mt-2 mb-8">ブランド価値</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {values.map((v) => (
            <div key={v.title} className="card p-8">
              <v.icon className="size-8 text-movah-red" />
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
