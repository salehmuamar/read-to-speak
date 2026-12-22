"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { Locale } from "@/types/curriculum";
import { getDictionary, type Dictionary } from "@/lib/i18n";

interface LocaleContextValue {
  locale: Locale;
  dir: "ltr" | "rtl";
  t: Dictionary;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    let active = true;
    fetch("/api/profile")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { profile?: { locale?: Locale } } | null) => {
        if (!active || !data?.profile?.locale) return;
        const saved = data.profile.locale;
        setLocaleState(saved);
        document.documentElement.lang = saved;
        document.documentElement.dir = saved === "ar" ? "rtl" : "ltr";
      })
      .catch(() => {
        // Keep default English locale when offline or during initial load
      });
    return () => {
      active = false;
    };
  }, []);

  const setLocale = (next: Locale): void => {
    setLocaleState(next);
    document.documentElement.lang = next;
    document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
    fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale: next }),
    }).catch(() => {
      // Non-fatal preference sync error
    });
  };

  const toggleLocale = (): void => {
    setLocale(locale === "en" ? "ar" : "en");
  };

  const value: LocaleContextValue = {
    locale,
    dir: locale === "ar" ? "rtl" : "ltr",
    t: getDictionary(locale),
    setLocale,
    toggleLocale,
  };

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used within LocaleProvider");
  }
  return ctx;
}
