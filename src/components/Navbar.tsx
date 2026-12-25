"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Compass,
  Globe,
  GraduationCap,
  Menu,
  Sparkles,
  UserCircle2,
  Volume2,
  X,
} from "lucide-react";
import { useLocale } from "./LocaleProvider";
import { BrandMark } from "./BrandMark";

export function Navbar() {
  const pathname = usePathname();
  const { locale, t, toggleLocale } = useLocale();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { href: "/", label: t.navHome, icon: BookOpen },
    { href: "/method", label: t.navMethod, icon: Compass },
    { href: "/grammar", label: t.navGrammar, icon: GraduationCap },
    { href: "/placement-test", label: t.navPlacement, icon: Volume2 },
    { href: "/generator", label: t.navGenerator, icon: Sparkles },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#e2e7e5] bg-[#fbfbf9]/95 backdrop-blur-md print:hidden">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <BrandMark className="h-9 w-9 p-1.5" />
          <div className="leading-tight">
            <div className="font-serif text-base font-bold tracking-tight text-[#111c1b]">
              Read <span className="font-normal italic text-[#0f6b64]">to</span> Speak
            </div>
            <div className="text-[11px] font-medium text-[#687774]">
              {t.brandTagline}
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-[#e2e7e5] bg-white p-1 md:flex">
          {links.map((link) => {
            const Icon = link.icon;
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-[#0f6b64] text-white"
                    : "text-[#475654] hover:bg-[#f3f6f5] hover:text-[#111c1b]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/account"
            aria-label="Account"
            title={locale === "ar" ? "الحساب" : "Account"}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition ${
              pathname.startsWith("/account")
                ? "border-[#0f6b64] bg-[#0f6b64] text-white"
                : "border-[#e2e7e5] bg-white text-[#475654] hover:border-[#0f6b64] hover:text-[#0f6b64]"
            }`}
          >
            <UserCircle2 className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#e2e7e5] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#111c1b] transition hover:border-[#0f6b64] hover:text-[#0f6b64]"
            aria-label="Toggle language"
          >
            <Globe className="h-3.5 w-3.5 text-[#0f6b64]" />
            <span>{locale === "en" ? "العربية" : "English"}</span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e2e7e5] bg-white text-[#475654] md:hidden"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="border-t border-[#e2e7e5] bg-[#fbfbf9] px-4 py-3 md:hidden">
          <div className="grid gap-1">
            {links.map((link) => {
              const Icon = link.icon;
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    active
                      ? "bg-[#0f6b64] text-white"
                      : "text-[#475654] hover:bg-[#f3f6f5]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
