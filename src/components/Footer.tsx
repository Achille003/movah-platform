"use client";
import Link from "next/link";
import { navItems } from "@/data/nav";
import { categories } from "@/data/catalog";
import Logo from "./Logo";
import { InstallButton } from "./InstallPrompt";
import LanguageSwitcher from "./LanguageSwitcher";
import { useI18n } from "@/i18n/I18nProvider";

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="mt-20 bg-movah-burgundy text-white">
      <div className="container-movah grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light size={44} />
          <p className="mt-3 max-w-md text-sm text-white/70">{t("footer.about")}</p>
          <p className="mt-4 text-sm font-bold text-movah-red">{t("footer.tagline")}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <LanguageSwitcher dark up />
            <InstallButton />
          </div>
        </div>
        <div>
          <p className="mb-3 font-bold">{t("footer.menu")}</p>
          <ul className="space-y-2 text-sm text-white/80">
            {navItems.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="hover:text-white">
                  {t(n.key)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-3 font-bold">{t("footer.categories")}</p>
          <ul className="space-y-2 text-sm text-white/80">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/products?category=${c.id}`} className="hover:text-white">
                  {t(`categories.${c.id}`)}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/partners" className="font-bold text-white hover:underline">
                {t("footer.partners")}
              </Link>
            </li>
            <li>
              <Link href="/contact?type=ad" className="hover:text-white">
                {t("footer.advertise")}
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-white">
                {t("footer.privacy")}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/50">
        © {new Date().getFullYear()} MOVAH. {t("footer.disclaimer")}
      </div>
    </footer>
  );
}
