import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Wordmark } from "@/components/Logo";
import { comingSoon } from "@/lib/site-access";

export const metadata: Metadata = {
  title: { absolute: "MOVAH｜Coming soon" },
  description:
    "トレーラーハウスを探す・比べる・選ぶ・つながる比較プラットフォーム MOVAH。まもなくオープンします。",
};

export default async function ComingSoon({
  searchParams,
}: {
  searchParams: Promise<{ e?: string }>;
}) {
  if (!comingSoon()) redirect("/");
  const failed = (await searchParams).e === "1";
  return (
    <main className="relative flex min-h-screen flex-col items-center overflow-hidden bg-movah-burgundy px-6 text-center text-white">
      <span
        className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-movah-red/20 blur-3xl"
        aria-hidden
      />
      <span
        className="pointer-events-none absolute -bottom-40 -left-24 size-96 rounded-full bg-movah-red/10 blur-3xl"
        aria-hidden
      />

      <div className="flex flex-1 flex-col items-center justify-center py-16">
        <Wordmark light className="text-6xl sm:text-8xl" />
        <p className="mt-8 text-sm font-bold tracking-[0.4em] text-movah-red">
          COMING SOON
        </p>
        <h1 className="mt-4 text-2xl font-black sm:text-4xl">
          まもなくオープンします
        </h1>
        <p className="mt-4 max-w-xl text-white/75">
          トレーラーハウスを「探す・比べる・選ぶ・つながる」ための比較プラットフォーム。
          <br className="hidden sm:inline" />
          Move + Value + House = MOVAH
        </p>
        <p className="mt-2 text-sm text-white/50">
          Trailer house comparison platform — opening soon.
        </p>
        <Link href="/partners" className="mt-10 rounded-full border border-white/30 px-5 py-2.5 text-sm font-bold hover:bg-white/10">
          掲載をご希望のメーカー様はこちら →
        </Link>
      </div>

      <footer className="flex flex-col items-center gap-2 pb-6 text-[11px] text-white/40">
        <details className="group" open={failed}>
          <summary className="cursor-pointer list-none hover:text-white/70">
            ログイン
          </summary>
          <form
            action="/api/access"
            method="post"
            className="mt-2 flex items-center gap-2"
          >
            <label htmlFor="password" className="sr-only">
              パスワード
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="パスワード"
              className="w-40 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-white placeholder:text-white/40 focus:border-white/50 focus:outline-none"
            />
            <button className="rounded-full bg-white/15 px-3 py-1 text-xs text-white hover:bg-white/25">
              →
            </button>
          </form>
          {failed && (
            <p role="alert" className="mt-1 text-movah-red">
              パスワードが正しくありません
            </p>
          )}
        </details>
        <p>
          © {new Date().getFullYear()} MOVAH 株式会社 ·{" "}
          <Link href="/privacy" className="hover:text-white/70">
            プライバシーポリシー
          </Link>
        </p>
      </footer>
    </main>
  );
}
