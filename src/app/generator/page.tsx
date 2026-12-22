"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { CEFR_LEVELS } from "@/data/curriculum/levels";
import type { CefrLevel, UnitData } from "@/types/curriculum";
import { useLocale } from "@/components/LocaleProvider";

export default function GeneratorPage() {
  const { locale } = useLocale();
  const [level, setLevel] = useState<CefrLevel>("B1");
  const [topic, setTopic] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [createdUnit, setCreatedUnit] = useState<UnitData | null>(null);
  const [customUnits, setCustomUnits] = useState<UnitData[]>([]);

  useEffect(() => {
    fetch("/api/generate-unit")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { units?: UnitData[] } | null) => {
        if (data?.units) setCustomUnits(data.units);
      })
      .catch(() => {
        // Non-fatal list load error
      });
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate-unit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ level, topic: topic.trim() }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "Failed to generate unit.");
        setLoading(false);
        return;
      }
      const data = (await res.json()) as { unit: UnitData };
      setCreatedUnit(data.unit);
      setCustomUnits((prev) => [data.unit, ...prev]);
      setTopic("");
    } catch {
      setError("Network error while generating unit.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">
          {locale === "ar"
            ? "مولّد الوحدات الذكي (AI Unit Generator)"
            : "AI Unit Generator"}
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          {locale === "ar"
            ? "أنشئ عدداً غير محدود من وحدات Read to Speak لأي مستوى وموضوع، كاملة بالقطعة والمفردات وأسئلة التحدث."
            : "Create unlimited Read to Speak units for any CEFR level and topic — complete with passage, grammar focus, vocabulary, and speaking prompts."}
        </p>
      </div>

      <form
        onSubmit={handleGenerate}
        className="space-y-4 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm"
      >
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-600">
            Target CEFR Level
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            {CEFR_LEVELS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLevel(l.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  level === l.id
                    ? "bg-stone-900 text-white"
                    : "border border-stone-200 bg-stone-50 text-stone-700 hover:border-stone-400"
                }`}
              >
                {l.id}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="topic-input"
            className="block text-xs font-bold uppercase tracking-wider text-stone-600"
          >
            Topic
          </label>
          <input
            id="topic-input"
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., Remote work, Building deep focus, Managing money..."
            dir="ltr"
            className="mt-2 w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-3 text-sm text-stone-900 focus:border-amber-500 focus:bg-white focus:outline-none"
          />
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || topic.trim().length < 2}
          className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-40"
        >
          <Sparkles className="h-4 w-4" />
          <span>{loading ? "Generating Unit..." : "Generate Complete Unit"}</span>
        </button>
      </form>

      {createdUnit && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <div>
            <div className="text-xs font-bold uppercase tracking-wide text-emerald-800">
              Ready · {createdUnit.level}
            </div>
            <div className="mt-0.5 text-lg font-bold text-stone-900">
              {createdUnit.title}
            </div>
          </div>
          <Link
            href={`/learn/${encodeURIComponent(createdUnit.level)}/${encodeURIComponent(createdUnit.id)}`}
            className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-stone-800"
          >
            <span>Open Unit Workspace</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {customUnits.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-stone-900">
            Saved Custom Units ({customUnits.length})
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {customUnits.map((unit) => (
              <Link
                key={unit.id}
                href={`/learn/${encodeURIComponent(unit.level)}/${encodeURIComponent(unit.id)}`}
                className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition hover:border-amber-400"
              >
                <div>
                  <div className="text-xs font-bold text-amber-800">
                    {unit.level} · {unit.topic}
                  </div>
                  <div className="mt-0.5 font-bold text-stone-900">
                    {unit.title}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-stone-400" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
