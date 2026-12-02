"use client";
import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { Download, Share, SquarePlus, EllipsisVertical, X } from "lucide-react";
import { useCompare } from "./CompareProvider";

// ---- Store global : capture l'événement `beforeinstallprompt` (Android / Chrome / Edge) ----
type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

let deferred: BIPEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // on affiche notre propre bouton
    deferred = e as BIPEvent;
    emit();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    deferred = null;
    emit();
  });
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

const isIOS = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

const isMobile = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || isIOS();

/** "native" = invite système dispo, "ios"/"manual" = instructions, null = rien à afficher */
function useInstallMode(): "native" | "ios" | "manual" | null {
  return useSyncExternalStore(
    subscribe,
    () => {
      if (installed || isStandalone()) return null;
      if (deferred) return "native";
      if (isIOS()) return "ios";
      if (isMobile()) return "manual";
      return null;
    },
    () => null,
  );
}

async function promptNative() {
  if (!deferred) return;
  await deferred.prompt();
  await deferred.userChoice;
  deferred = null;
  emit();
}

// ---- UI ----

function Instructions({ mode, onClose }: { mode: "ios" | "manual"; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 p-4 sm:items-center" onClick={onClose}>
      <div className="w-full max-w-sm rounded-3xl bg-white p-6" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal>
        <div className="flex items-start justify-between">
          <Image src="/icons/icon-192.png" alt="" width={56} height={56} className="rounded-2xl border" />
          <button onClick={onClose} aria-label="閉じる" className="rounded-full p-1 hover:bg-movah-rose">
            <X className="size-5" />
          </button>
        </div>
        <p className="mt-4 text-lg font-black">MOVAHアプリをホーム画面に追加</p>
        <ol className="mt-4 space-y-3 text-sm">
          {mode === "ios" ? (
            <>
              <li className="flex items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-movah-rose font-black">1</span>
                画面下（または上）の <Share className="inline size-5 text-blue-500" />「共有」をタップ
              </li>
              <li className="flex items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-movah-rose font-black">2</span>
                <SquarePlus className="inline size-5" />「ホーム画面に追加」を選択
              </li>
              <li className="flex items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-movah-rose font-black">3</span>
                右上の「追加」をタップして完了
              </li>
            </>
          ) : (
            <>
              <li className="flex items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-movah-rose font-black">1</span>
                ブラウザのメニュー <EllipsisVertical className="inline size-5" /> を開く
              </li>
              <li className="flex items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-movah-rose font-black">2</span>
                「アプリをインストール」または「ホーム画面に追加」を選択
              </li>
            </>
          )}
        </ol>
        <p className="mt-4 text-xs text-movah-wine">インストール後は、オフラインでも閲覧済みのメーカー・製品情報を確認できます。</p>
        <button onClick={onClose} className="btn-primary mt-5 w-full">
          OK
        </button>
      </div>
    </div>
  );
}

/** Bouton « アプリをインストール » (menu mobile, pied de page…) */
export function InstallButton({ className = "" }: { className?: string }) {
  const mode = useInstallMode();
  const [help, setHelp] = useState(false);
  if (!mode) return null;
  return (
    <>
      <button onClick={() => (mode === "native" ? promptNative() : setHelp(true))} className={`btn-accent ${className}`}>
        <Download className="size-4" /> アプリをインストール
      </button>
      {help && mode !== "native" && <Instructions mode={mode} onClose={() => setHelp(false)} />}
    </>
  );
}

const DISMISS_KEY = "movah-install-dismissed";
const dismissedRecently = () => {
  const t = Number(localStorage.getItem(DISMISS_KEY) ?? 0);
  return Date.now() - t < 7 * 24 * 3600 * 1000; // 7 jours
};

/** Bannière flottante affichée aux visiteurs mobiles. */
export function InstallBanner() {
  const mode = useInstallMode();
  const { ids } = useCompare();
  const wasDismissed = useSyncExternalStore(subscribe, dismissedRecently, () => true);
  const [hidden, setHidden] = useState(false);
  const [help, setHelp] = useState(false);

  if (!mode || hidden || wasDismissed) return null;

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setHidden(true);
  };

  return (
    <>
      <div
        className={`fixed inset-x-3 z-50 flex items-center gap-3 rounded-2xl bg-movah-burgundy p-3 text-white shadow-2xl lg:hidden ${
          ids.length > 0 ? "bottom-24" : "bottom-3"
        }`}
        role="region"
        aria-label="アプリのインストール"
      >
        <Image src="/icons/icon-192.png" alt="" width={44} height={44} className="rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-black">MOVAHアプリ</p>
          <p className="truncate text-xs text-white/70">ホーム画面から、オフラインでも閲覧</p>
        </div>
        <button
          onClick={() => (mode === "native" ? promptNative() : setHelp(true))}
          className="rounded-full bg-movah-red px-4 py-2 text-xs font-bold"
        >
          インストール
        </button>
        <button onClick={dismiss} aria-label="閉じる" className="p-1 text-white/70">
          <X className="size-4" />
        </button>
      </div>
      {help && mode !== "native" && <Instructions mode={mode} onClose={() => setHelp(false)} />}
    </>
  );
}
