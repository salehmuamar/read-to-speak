import type { LevelInfo } from "@/types/curriculum";

export const CEFR_LEVELS: LevelInfo[] = [
  {
    id: "A2",
    name: "A2 — Foundation",
    arabicName: "A2 — التأسيس",
    subtitle: "Everyday vocabulary, clear context clues, and simple confident speaking.",
    arabicSubtitle: "المفردات اليومية، فهم السياق البسيط، وبناء الثقة في التحدث.",
    totalUnits: 20,
    wordsPerUnit: 20,
    books: ["A2 Foundation (01–10)", "A2 Continuation (11–20)"],
    previewUnitId: "a2-unit-11",
    colorClass: "bg-emerald-600",
  },
  {
    id: "B1",
    name: "B1 — Core",
    arabicName: "B1 — الأساسي",
    subtitle: "Transition from passive reading into connected, natural everyday speaking.",
    arabicSubtitle: "الانتقال من الفهم السلبي إلى التحدث المترابط والطبيعي.",
    totalUnits: 24,
    wordsPerUnit: 15,
    books: ["B1 Core (01–12)", "B1 Continuation (13–24)"],
    previewUnitId: "b1-unit-01",
    colorClass: "bg-amber-600",
  },
  {
    id: "B1+",
    name: "B1+ — Bridge",
    arabicName: "B1+ — الجسر",
    subtitle: "Sharper synonyms, collocations, and expressing personal reflections clearly.",
    arabicSubtitle: "مرادفات أدق، متلازمات لفظية، والتعبير عن الآراء بوضوح.",
    totalUnits: 24,
    wordsPerUnit: 15,
    books: ["B1+ Bridge (01–12)", "B1+ Continuation (13–24)"],
    previewUnitId: "b1plus-unit-01",
    colorClass: "bg-orange-600",
  },
  {
    id: "B2",
    name: "B2 — Advanced",
    arabicName: "B2 — المتقدم",
    subtitle: "Inferring meaning from complex ideas, register, and structured arguments.",
    arabicSubtitle: "استنباط المعنى من النصوص المركبة وتطوير أسلوب النقاش.",
    totalUnits: 24,
    wordsPerUnit: 15,
    books: ["B2 Advanced (01–12)", "B2 Continuation (13–24)"],
    previewUnitId: "b2-unit-01",
    colorClass: "bg-sky-600",
  },
  {
    id: "B2+",
    name: "B2+ — Near-Advanced",
    arabicName: "B2+ — شبه المتقدم",
    subtitle: "Nuanced reasoning, abstract concepts, and fluent spontaneous discussion.",
    arabicSubtitle: "التفكير الدقيق، المفاهيم المجردة، والنقاش التلقائي بطلاقة.",
    totalUnits: 24,
    wordsPerUnit: 15,
    books: ["B2+ Near-Advanced (01–12)", "B2+ Continuation (13–24)"],
    previewUnitId: "b2plus-unit-01",
    colorClass: "bg-indigo-600",
  },
  {
    id: "C1",
    name: "C1 — Mastery",
    arabicName: "C1 — الإتقان",
    subtitle: "Sophisticated precision, rhetorical control, and critical language mastery.",
    arabicSubtitle: "دقة التعبير المتقدمة، التحكم البلاغي، وإتقان الحوار النقدي.",
    totalUnits: 24,
    wordsPerUnit: 15,
    books: ["C1 Mastery (01–12)", "C1 Continuation (13–24)"],
    previewUnitId: "c1-unit-01",
    colorClass: "bg-rose-700",
  },
];

export function getLevelInfo(level: string): LevelInfo {
  const found = CEFR_LEVELS.find(
    (item) => item.id.toLowerCase() === level.toLowerCase(),
  );
  return found ?? CEFR_LEVELS[1];
}
