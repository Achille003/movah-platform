"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, Scale } from "lucide-react";
import { useCompare } from "./CompareProvider";
import { navItems } from "@/data/nav";
import Logo from "./Logo";
import { InstallButton } from "./InstallPrompt";
import LanguageSwitcher from "./LanguageSwitcher";
import { useI18n } from "@/i18n/I18nProvider";

export default function Header() {
  const pathname = usePathname();
  const { ids } = useCompare();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className={`sticky top-0 z-50 transition-all ${scrolled ? "bg-white/90 shadow-md backdrop-blur" : "bg-white"}`}>
      <div className="container-movah flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label={t("nav.homeAria")} className="shrink-0">
          <Logo size={36} />
        </Link>

        <nav className="hidden items-center gap-0.5 xl:flex">
          {navItems.slice(1).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`relative rounded-full px-3 py-2 text-sm font-bold whitespace-nowrap transition hover:bg-movah-rose ${
                isActive(item.href) ? "bg-movah-rose text-movah-red-dark" : ""
              }`}
            >
              {t(item.key)}
              {item.href === "/compare" && ids.length > 0 && (
                <span className="ml-1 rounded-full bg-movah-burgundy px-1.5 text-xs text-white">{ids.length}</span>
              )}
            </Link>
          ))}
          <LanguageSwitcher />
        </nav>

        <div className="flex items-center gap-1 xl:hidden">
          <LanguageSwitcher />
          <Link href="/compare" className="relative rounded-full p-2 hover:bg-movah-rose" aria-label={t("nav.compare")}>
            <Scale className="size-5" />
            {ids.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 grid size-4 place-items-center rounded-full bg-movah-burgundy text-[10px] text-white">
                {ids.length}
              </span>
            )}
          </Link>
          <button
            onClick={() => setOpen((v) => !v)}
            className="rounded-full p-2 hover:bg-movah-rose"
            aria-label={t("nav.menu")}
            aria-expanded={open}
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t bg-white xl:hidden">
          <ul className="container-movah flex flex-col py-2">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`block rounded-xl px-4 py-3 font-bold ${isActive(item.href) ? "bg-movah-rose" : ""}`}
                >
                  {t(item.key)}
                </Link>
              </li>
            ))}
            <li className="px-4 pt-2 pb-3">
              <InstallButton className="w-full" />
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
