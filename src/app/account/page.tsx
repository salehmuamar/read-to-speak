"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, Lock, LogOut, UserCircle2 } from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";

interface PublicUser {
  id: number;
  name: string;
  email: string;
  createdAt: string;
}

interface UserStats {
  totalUsers: number;
  activatedWords: number;
  unitsStudied: number;
}

function safeNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/account")) {
    return "/";
  }
  return raw;
}

function AccountContent() {
  const { locale } = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeNextPath(searchParams.get("next"));
  const [user, setUser] = useState<PublicUser | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (data: { user?: PublicUser | null; stats?: UserStats | null } | null) => {
          if (data) {
            setUser(data.user ?? null);
            setStats(data.stats ?? null);
          }
        },
      )
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const endpoint = mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const payload =
        mode === "signup" ? { name, email, password } : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        user?: PublicUser;
        error?: string;
      };

      if (!res.ok || !data.user) {
        setError(data.error ?? "Authentication failed.");
        return;
      }

      setUser(data.user);
      setName("");
      setEmail("");
      setPassword("");

      router.push(nextPath);
      router.refresh();
      return;
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setStats(null);
  };

  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-[#687774]">
        Loading account...
      </div>
    );
  }

  if (user) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="rounded-3xl border border-[#e2e7e5] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#111c1b] text-[#cce9e4]">
                <UserCircle2 className="h-7 w-7" />
              </span>
              <div>
                <h1 className="font-serif text-2xl font-semibold text-[#111c1b]">
                  {user.name}
                </h1>
                <p className="text-xs text-[#687774]" dir="ltr">
                  {user.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#d3dcd9] bg-white px-4 py-2 text-xs font-semibold text-[#475654] hover:bg-[#f7f9f8]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{locale === "ar" ? "تسجيل الخروج" : "Sign Out"}</span>
            </button>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-emerald-50 p-4 ring-1 ring-emerald-200">
              <div className="font-serif text-3xl font-bold text-emerald-800">
                {stats?.activatedWords ?? 0}
              </div>
              <div className="text-xs font-medium text-emerald-900">
                {locale === "ar" ? "كلمات مفعّلة" : "Activated Words"}
              </div>
            </div>
            <div className="rounded-2xl bg-[#eaf4f2] p-4 ring-1 ring-[#bedcd7]">
              <div className="font-serif text-3xl font-bold text-[#0f6b64]">
                {stats?.unitsStudied ?? 0}
              </div>
              <div className="text-xs font-medium text-[#0f6b64]">
                {locale === "ar" ? "وحدات قيد الدراسة" : "Units Studied"}
              </div>
            </div>
            <div className="rounded-2xl bg-[#eaf4f2] p-4 ring-1 ring-[#bedcd7]">
              <div className="font-serif text-3xl font-bold text-[#0f6b64]">
                {stats?.totalUsers ?? 1}
              </div>
              <div className="text-xs font-medium text-[#0f6b64]">
                {locale === "ar" ? "إجمالي الحسابات" : "Registered Accounts"}
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2 rounded-xl bg-emerald-50/60 px-4 py-3 text-xs font-semibold text-emerald-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>
              {locale === "ar"
                ? "تم تسجيل دخولك بنجاح باستخدام جلسة آمنة (HTTP-only Cookie + scrypt)."
                : "Signed in securely with HTTP-only session cookie and scrypt password hashing."}
            </span>
          </div>

          <div className="mt-6">
            <Link
              href="/learn/B1/b1-unit-01"
              className="inline-flex items-center gap-2 rounded-xl bg-[#111c1b] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0f6b64]"
            >
              <span>
                {locale === "ar" ? "متابعة الدراسة" : "Continue Studying"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="text-center">
        <span className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full bg-[#e3f1ef] px-3 py-1 text-xs font-semibold text-[#0f6b64]">
          <Lock className="h-3.5 w-3.5" />
          <span>{locale === "ar" ? "الدخول يتطلب حساباً" : "Account Required"}</span>
        </span>
        <h1 className="font-serif text-3xl font-semibold text-[#111c1b]">
          {locale === "ar" ? "حسابك الشخصي" : "Your Account"}
        </h1>
        <p className="mt-1 text-sm text-[#475654]">
          {locale === "ar"
            ? "أنشئ حساباً مجانياً أو سجّل الدخول للوصول إلى منصة Read to Speak."
            : "Create an account or sign in to access Read to Speak."}
        </p>
      </div>

      <div className="rounded-3xl border border-[#e2e7e5] bg-white p-6 shadow-sm">
        <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-[#f3f6f5] p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
            }}
            className={`rounded-lg py-2 transition ${
              mode === "signup"
                ? "bg-white text-[#111c1b] shadow-xs"
                : "text-[#475654]"
            }`}
          >
            {locale === "ar" ? "إنشاء حساب" : "Sign Up"}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`rounded-lg py-2 transition ${
              mode === "login"
                ? "bg-white text-[#111c1b] shadow-xs"
                : "text-[#475654]"
            }`}
          >
            {locale === "ar" ? "تسجيل الدخول" : "Sign In"}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label className="block text-xs font-semibold text-[#475654]">
                {locale === "ar" ? "الاسم الكامل" : "Full Name"}
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Saleh Muamar"
                dir="ltr"
                className="mt-1 w-full rounded-xl border border-[#d3dcd9] bg-[#f7f9f8] px-3.5 py-2.5 text-sm focus:border-[#0f6b64] focus:bg-white focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#475654]">
              {locale === "ar" ? "البريد الإلكتروني" : "Email"}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              dir="ltr"
              className="mt-1 w-full rounded-xl border border-[#d3dcd9] bg-[#f7f9f8] px-3.5 py-2.5 text-sm focus:border-[#0f6b64] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#475654]">
              {locale === "ar" ? "كلمة المرور" : "Password"}
            </label>
            <input
              type="password"
              required
              minLength={mode === "signup" ? 6 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              dir="ltr"
              className="mt-1 w-full rounded-xl border border-[#d3dcd9] bg-[#f7f9f8] px-3.5 py-2.5 text-sm focus:border-[#0f6b64] focus:bg-white focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#111c1b] py-3 text-sm font-semibold text-white transition hover:bg-[#0f6b64] disabled:opacity-50"
          >
            {submitting
              ? locale === "ar"
                ? "جاري المعالجة..."
                : "Please wait..."
              : mode === "signup"
                ? locale === "ar"
                  ? "إنشاء الحساب"
                  : "Create Account"
                : locale === "ar"
                  ? "دخول"
                  : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-[#687774]">
          Loading account...
        </div>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
