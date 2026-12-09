// Suivi des interactions (côté navigateur) : base du paiement au clic.
// Visiteur = identifiant aléatoire gardé dans ce navigateur (pas de cookie, pas d'IP, pas de nom).
export type ClientEventType = "MAKER_VIEW" | "PRODUCT_VIEW" | "WEBSITE_CLICK" | "PHONE_CLICK" | "COMPARE_ADD";

const VID_KEY = "movah-vid";

export function visitorId(): string {
  try {
    let id = localStorage.getItem(VID_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(VID_KEY, id);
    }
    return id;
  } catch {
    return "anonymous";
  }
}

export function track(type: ClientEventType, ids: { maker?: string; product?: string }) {
  if (typeof window === "undefined" || !navigator.onLine) return;
  const body = JSON.stringify({
    type,
    maker: ids.maker,
    product: ids.product,
    visitorId: visitorId(),
    path: location.pathname,
    locale: localStorage.getItem("movah-locale") ?? undefined,
    referrer: document.referrer || undefined,
  });
  // sendBeacon survit à un changement de page (clic vers le site du constructeur).
  const blob = new Blob([body], { type: "application/json" });
  if (!navigator.sendBeacon?.("/api/track", blob)) {
    fetch("/api/track", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
  }
}
