import type { Metadata, Viewport } from "next";
import { Noto_Sans_JP } from "next/font/google";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";

const okomito = localFont({
  src: "../fonts/Okomito-Medium.otf",
  variable: "--font-okomito",
  display: "swap",
});

const notoSansJP = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  variable: "--font-noto-jp",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "MOVAH｜トレーラーハウス比較",
    template: "%s｜MOVAH",
  },
  description:
    "トレーラーハウスのメーカーと製品を探して、比べて、選べる比較プラットフォーム。",
  applicationName: "MOVAH",
  appleWebApp: { capable: true, title: "MOVAH", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#270000",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className={`${okomito.variable} ${notoSansJP.variable}`}>
      <body className="flex min-h-screen flex-col">
        {children}
        {/* Script molah.net demandé par l'équipe : chargé sur toutes les pages (layout racine). */}
        <Script src="https://molah.net/t.js" data-site="dod_31a2b37abb1b" data-banner="true" strategy="afterInteractive" />
      </body>
    </html>
  );
}
