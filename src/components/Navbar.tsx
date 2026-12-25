"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Menu, UserCircle2, X } from "lucide-react";
import { useLocale } from "./LocaleProvider";
import { BrandMark } from "./BrandMark";

export function Navbar() {
  const pathname = usePathname();
  const { locale, toggleLocale } = useLocale();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { href: "/", label: locale === "ar" ? "الرئيسية" : "Home" },
    { href: "/method", label: locale === "ar" ? "المنهجية" : "Method" },
    { href: "/grammar", label: locale === "ar" ? "القواعد" : "Grammar" },
    { href: "/placement-test", label: locale === "ar" ? "تحديد المستوى" : "Placement" },
    { href: "/generator", label: locale === "ar" ? "مولّد AI" : "AI Studio" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#e2e7e5] bg-[#fbfbf9]/95 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <BrandMark className="h-8 w-8 rounded-lg p-1.5" />
          <span className="whitespace-nowrap font-serif text-lg font-bold tracking-tight text-[#111c1b]">
            Read <span className="font-normal italic text-[#0f6b64]">to</span> Speak
          </span>
        </Link>

        {/* Single-row editorial hairline nav (never wraps) */}
        <nav className="hidden h-full items-center gap-7 md:flex">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative flex h-full items-center whitespace-nowrap text-[13px] font-medium transition ${
                  active
                    ? "text-[#111c1b]"
                    : "text-[#687774] hover:text-[#111c1b]"
                }`}
              >
                <span>{link.label}</span>
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#0f6b64]" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[#475654] transition hover:text-[#0f6b64]"
            aria-label="Toggle language"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{locale === "en" ? "العربية" : "English"}</span>
          </button>

          <span className="h-4 w-px bg-[#e2e7e5]" aria-hidden="true" />

          <Link
            href="/account"
            aria-label="Account"
            title={locale === "ar" ? "الحساب" : "Account"}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold transition ${
              pathname.startsWith("/account")
                ? "text-[#0f6b64]"
                : "text-[#475654] hover:text-[#111c1b]"
            }`}
          >
            <UserCircle2 className="h-4 w-4" />
            <span className="hidden sm:inline">
              {locale === "ar" ? "الحساب" : "Account"}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#475654] hover:bg-[#f3f6f5] md:hidden"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="border-t border-[#e2e7e5] bg-[#fbfbf9] px-4 py-2 md:hidden">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`block border-b border-[#edf0ef] py-3 text-sm font-medium last:border-b-0 ${
                  active ? "text-[#0f6b64]" : "text-[#475654]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
