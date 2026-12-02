import type { Metadata } from "next";
import { Mail, Clock, Megaphone } from "lucide-react";
import ContactForm from "./ContactForm";

export const metadata: Metadata = { title: "お問い合わせ・見積もり依頼" };

export default async function ContactPage({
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
          <p className="eyebrow !text-movah-red">CONTACT</p>
          <h1 className="mt-2 text-3xl font-black sm:text-4xl">お問い合わせ・見積もり依頼</h1>
          <p className="mt-2 text-white/70">複数のメーカーへまとめて見積もり・資料請求ができます。</p>
        </div>
      </section>
      <div className="container-movah grid gap-8 py-10 lg:grid-cols-[1fr_320px]">
        <ContactForm initialProduct={one("product")} initialMaker={one("maker")} initialType={one("type") === "ad" ? "ad" : "quote"} />
        <aside className="space-y-4">
          {[
            { icon: Mail, title: "見積もり・資料請求", text: "選択したメーカーへMOVAHからお問い合わせ内容をお届けします。" },
            { icon: Clock, title: "ご返信の目安", text: "通常2〜3営業日以内にメーカーまたはMOVAHからご連絡します。" },
            { icon: Megaphone, title: "広告・掲載のご相談", text: "バナー、動画、スポンサー掲載など各種プランをご用意しています。" },
          ].map((b) => (
            <div key={b.title} className="card flex gap-4 p-5">
              <b.icon className="size-6 shrink-0 text-movah-wine" />
              <div>
                <p className="font-black">{b.title}</p>
                <p className="text-sm text-movah-wine/70">{b.text}</p>
              </div>
            </div>
          ))}
        </aside>
      </div>
    </>
  );
}
