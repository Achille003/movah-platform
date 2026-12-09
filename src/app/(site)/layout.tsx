import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CompareProvider } from "@/components/CompareProvider";
import CompareBar from "@/components/CompareBar";
import RegisterSW from "@/components/RegisterSW";
import OfflineBanner from "@/components/OfflineBanner";
import { InstallBanner } from "@/components/InstallPrompt";
import { CatalogProvider } from "@/components/CatalogProvider";
import { I18nProvider } from "@/i18n/I18nProvider";
import { getCatalog } from "@/lib/catalog-server";

// Site public : le catalogue publié vient de la base (mis en cache, rafraîchi par l'admin).
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const catalog = await getCatalog();
  return (
    <I18nProvider>
      <CatalogProvider value={catalog}>
        <CompareProvider>
          <OfflineBanner />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CompareBar />
          <InstallBanner />
          <RegisterSW />
        </CompareProvider>
      </CatalogProvider>
    </I18nProvider>
  );
}
