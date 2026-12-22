"use client";

import { MessageCircle } from "lucide-react";
import { useLocale } from "./LocaleProvider";
import { PenguinLogo } from "./PenguinLogo";

const WHATSAPP_NUMBER_DISPLAY = "+962 78 041 6659";
const WHATSAPP_URL = "https://wa.me/962780416659";
const LINKEDIN_URL = "https://www.linkedin.com/in/saleh-muamar/";

export function Footer() {
  const { locale } = useLocale();

  return (
    <footer className="mt-16 border-t border-stone-200 bg-white/80 print:hidden">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-stone-600 sm:px-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <PenguinLogo className="h-7 w-7 rounded-lg p-1" />
          <span className="font-serif text-sm font-bold text-stone-900">
            Read <span className="font-normal italic text-amber-700">to</span> Speak
          </span>
          <span>·</span>
          <span className="font-medium text-stone-700">
            {locale === "ar" ? "تطوير: Saleh Muamar" : "Built by Saleh Muamar"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5" dir="ltr">
          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Saleh Muamar on LinkedIn"
            className="group inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1.5 font-semibold text-sky-800 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-[#0a66c2] hover:bg-[#0a66c2] hover:text-white hover:shadow-md"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:scale-110"
              aria-hidden="true"
            >
              <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
            </svg>
            <span>Saleh Muamar</span>
          </a>

          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 font-semibold text-emerald-800 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-emerald-600 hover:bg-emerald-600 hover:text-white hover:shadow-md"
          >
            <MessageCircle className="h-3.5 w-3.5 transition-transform duration-200 group-hover:scale-110" />
            <span>WhatsApp: {WHATSAPP_NUMBER_DISPLAY}</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
