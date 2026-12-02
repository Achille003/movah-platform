"use client";
import { useSyncExternalStore } from "react";
import { WifiOff } from "lucide-react";

const subscribe = (cb: () => void) => {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
};

export function useIsOffline() {
  return useSyncExternalStore(subscribe, () => !navigator.onLine, () => false);
}

export default function OfflineBanner() {
  const offline = useIsOffline();
  if (!offline) return null;
  return (
    <div className="flex items-center justify-center gap-2 bg-movah-red px-4 py-1.5 text-xs font-bold text-white" role="status">
      <WifiOff className="size-3.5" />
      オフラインです。保存済みの情報を表示しています。
    </div>
  );
}
