"use client";
import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { manufacturers, products, usages } from "@/data/catalog";

const prefectures =
  "北海道,青森県,岩手県,宮城県,秋田県,山形県,福島県,茨城県,栃木県,群馬県,埼玉県,千葉県,東京都,神奈川県,新潟県,富山県,石川県,福井県,山梨県,長野県,岐阜県,静岡県,愛知県,三重県,滋賀県,京都府,大阪府,兵庫県,奈良県,和歌山県,鳥取県,島根県,岡山県,広島県,山口県,徳島県,香川県,愛媛県,高知県,福岡県,佐賀県,長崎県,熊本県,大分県,宮崎県,鹿児島県,沖縄県".split(",");

export default function ContactForm({
  initialProduct,
  initialMaker,
  initialType,
}: {
  initialProduct: string;
  initialMaker: string;
  initialType: "quote" | "ad";
}) {
  const fromProduct = products.find((p) => p.id === initialProduct)?.manufacturerId;
  const [type, setType] = useState(initialType);
  const [makers, setMakers] = useState<string[]>([initialMaker || fromProduct].filter(Boolean) as string[]);
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!navigator.onLine) {
      setStatus("error");
      setError("オフラインのため送信できません。インターネットに接続してから再度お試しください。");
      return;
    }
    setStatus("sending");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, type, manufacturerIds: makers, consent: data.consent === "on" }),
    }).catch(() => null);
    if (res?.ok) setStatus("ok");
    else {
      setStatus("error");
      setError((await res?.json().catch(() => null))?.error ?? "送信に失敗しました。時間をおいて再度お試しください。");
    }
  }

  if (status === "ok") {
    return (
      <div className="card flex flex-col items-center p-12 text-center">
        <CheckCircle2 className="size-16 text-green-600" />
        <p className="mt-4 text-2xl font-black">送信が完了しました</p>
        <p className="mt-2 text-movah-wine/70">お問い合わせありがとうございます。担当者よりご連絡いたします。</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-6 p-6 sm:p-8">
      <div className="grid grid-cols-2 gap-2 rounded-full bg-movah-rose p-1">
        {(
          [
            ["quote", "見積もり・資料請求"],
            ["ad", "広告・掲載のご相談"],
          ] as const
        ).map(([k, l]) => (
          <button
            type="button"
            key={k}
            onClick={() => setType(k)}
            className={`rounded-full py-2 text-sm font-bold ${type === k ? "bg-movah-burgundy text-white" : ""}`}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">お名前 *</label>
          <input name="fullName" required className="input" autoComplete="name" />
        </div>
        <div>
          <label className="label">メールアドレス *</label>
          <input name="email" type="email" required className="input" autoComplete="email" />
        </div>
        <div>
          <label className="label">電話番号</label>
          <input name="phone" type="tel" className="input" autoComplete="tel" />
        </div>
        <div>
          <label className="label">{type === "ad" ? "会社名" : "都道府県・住所"}</label>
          {type === "ad" ? (
            <input name="prefecture" className="input" autoComplete="organization" />
          ) : (
            <select name="prefecture" className="input" defaultValue="">
              <option value="">選択してください</option>
              {prefectures.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {type === "quote" && (
        <>
          <div>
            <label className="label">対象の製品</label>
            <select name="productId" className="input" defaultValue={initialProduct}>
              <option value="">特になし・相談したい</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <p className="label">問い合わせ先メーカー（複数選択可）</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {manufacturers.map((m) => (
                <label
                  key={m.id}
                  className={`flex cursor-pointer items-center gap-2 rounded-xl border-2 p-3 text-sm font-bold ${
                    makers.includes(m.id) ? "border-movah-burgundy bg-movah-rose" : ""
                  }`}
                >
                  <input
                    type="checkbox"
                    className="accent-movah-burgundy"
                    checked={makers.includes(m.id)}
                    onChange={(e) => setMakers(e.target.checked ? [...makers, m.id] : makers.filter((x) => x !== m.id))}
                  />
                  {m.name}
                </label>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">ご予算（万円）</label>
              <input name="budget" type="number" min={0} className="input" />
            </div>
            <div>
              <label className="label">利用目的</label>
              <select name="usage" className="input" defaultValue="">
                <option value="">選択してください</option>
                {usages.map((u) => (
                  <option key={u.id} value={u.label}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </>
      )}

      <div>
        <label className="label">メッセージ</label>
        <textarea name="message" rows={5} className="input" placeholder="ご要望・ご質問をご記入ください" />
      </div>

      <label className="flex items-start gap-2 text-sm">
        <input name="consent" type="checkbox" required className="mt-1 accent-movah-burgundy" />
        入力した個人情報を、お問い合わせ対応のためMOVAHおよび選択したメーカーに提供することに同意します。*
      </label>

      {status === "error" && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <button disabled={status === "sending"} className="btn-primary w-full disabled:opacity-60">
        {status === "sending" && <Loader2 className="size-4 animate-spin" />}
        送信する
      </button>
    </form>
  );
}
