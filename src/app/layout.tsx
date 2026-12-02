import type { Metadata, Viewport } from "next";
import { Noto_Sans_JP } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CompareProvider } from "@/components/CompareProvider";
import CompareBar from "@/components/CompareBar";
import RegisterSW from "@/components/RegisterSW";
import OfflineBanner from "@/components/OfflineBanner";
import { InstallBanner } from "@/components/InstallPrompt";
import { I18nProvider } from "@/i18n/I18nProvider";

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
    default: "MOVAH｜トレーラーハウス・モバイルハウス比較",
    template: "%s｜MOVAH",
  },
  description:
    "トレーラーハウス・モバイルハウスのメーカーと製品を探して、比べて、選べる比較プラットフォーム。",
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
        <I18nProvider>
        <CompareProvider>
          <OfflineBanner />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CompareBar />
          <InstallBanner />
          <RegisterSW />
        </CompareProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
