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
import { PenguinLogo } from "./PenguinLogo";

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
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#f7f4ec]/90 backdrop-blur-md print:hidden">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <PenguinLogo className="h-10 w-10" />
          <div className="leading-tight">
            <div className="font-serif text-base font-bold tracking-tight text-stone-900">
              Read <span className="font-normal italic text-amber-700">to</span> Speak
            </div>
            <div className="text-[11px] font-medium text-stone-500">
              {t.brandTagline}
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-stone-200/90 bg-white/80 p-1 shadow-xs md:flex">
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
                    ? "bg-stone-900 text-white shadow-xs"
                    : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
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
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border shadow-xs transition ${
              pathname.startsWith("/account")
                ? "border-stone-900 bg-stone-900 text-amber-300"
                : "border-stone-300 bg-white text-stone-700 hover:border-amber-600 hover:text-amber-800"
            }`}
          >
            <UserCircle2 className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-800 shadow-xs transition hover:border-amber-600 hover:text-amber-800"
            aria-label="Toggle language"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{locale === "en" ? "العربية" : "English"}</span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-700 md:hidden"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="border-t border-stone-200 bg-[#f7f4ec] px-4 py-3 md:hidden">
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
                      ? "bg-stone-900 text-white"
                      : "text-stone-700 hover:bg-stone-200/70"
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
