import { Suspense } from "react";
import type { Metadata } from "next";
import { Inter, IBM_Plex_Sans_Arabic, Newsreader } from "next/font/google";
import "./globals.css";
import { LocaleProvider } from "@/components/LocaleProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-newsreader",
});

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
});

export const metadata: Metadata = {
  title: "Read to Speak — A2 to C1 English Learning System",
  description:
    "Personal English learning studio turning input into active speaking: Listen, Shadow, Read, 5-Use Word Tracking Grid, Speaking Prompts, and AI Study Partner.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${inter.variable} ${newsreader.variable} ${ibmArabic.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[var(--canvas)] text-[var(--ink)] selection:bg-[#d8eeeb] selection:text-[#111c1b]">
        <LocaleProvider>
          <Suspense fallback={<div className="h-[61px] border-b border-[#e2e7e5] bg-[#fbfbf9]" />}>
            <Navbar />
          </Suspense>
          <main className="mx-auto max-w-7xl px-4 pb-12 pt-6 sm:px-6 print:max-w-none print:p-0">
            {children}
          </main>
          <Footer />
        </LocaleProvider>
      </body>
    </html>
  );
}
