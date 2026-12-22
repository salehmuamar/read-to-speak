import type { CefrLevel, VocabItem } from "@/types/curriculum";

export const MAX_WORD_USES = 5;

export function clampUsesCount(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(MAX_WORD_USES, Math.floor(value)));
}

export function isWordActivated(usesCount: number): boolean {
  return clampUsesCount(usesCount) >= MAX_WORD_USES;
}

export interface UnitActivationSummary {
  totalWords: number;
  activatedWords: number;
  totalUses: number;
  targetTotalUses: number;
  percent: number;
}

export function computeUnitProgress(
  vocabIds: string[],
  usesByWordId: Record<string, number>,
): UnitActivationSummary {
  const totalWords = vocabIds.length;
  const targetTotalUses = totalWords * MAX_WORD_USES;
  let activatedWords = 0;
  let totalUses = 0;

  for (const id of vocabIds) {
    const uses = clampUsesCount(usesByWordId[id] ?? 0);
    totalUses += uses;
    if (isWordActivated(uses)) {
      activatedWords += 1;
    }
  }

  const percent =
    targetTotalUses === 0 ? 0 : Math.round((totalUses / targetTotalUses) * 100);

  return {
    totalWords,
    activatedWords,
    totalUses,
    targetTotalUses,
    percent,
  };
}

function buildWordStemPatterns(word: string): RegExp {
  const clean = word.trim().toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const candidates = new Set<string>([clean]);

  if (clean.endsWith("s") && clean.length > 3) {
    candidates.add(clean.slice(0, -1));
  }
  if (clean.endsWith("ed") && clean.length > 4) {
    candidates.add(clean.slice(0, -2));
    candidates.add(clean.slice(0, -1));
  }
  if (clean.endsWith("ing") && clean.length > 5) {
    candidates.add(clean.slice(0, -3));
    candidates.add(`${clean.slice(0, -3)}e`);
  }
  if (!clean.includes(" ")) {
    candidates.add(`${clean}s`);
    candidates.add(`${clean}es`);
    candidates.add(`${clean}d`);
    candidates.add(`${clean}ed`);
    candidates.add(`${clean}ing`);
    if (clean.endsWith("e") && clean.length > 3) {
      candidates.add(`${clean.slice(0, -1)}ing`);
      candidates.add(`${clean.slice(0, -1)}ed`);
    }
    if (clean.endsWith("y") && clean.length > 3) {
      candidates.add(`${clean.slice(0, -1)}ies`);
      candidates.add(`${clean.slice(0, -1)}ied`);
    }
  }

  const alternation = Array.from(candidates).join("|");
  return new RegExp(`\\b(${alternation})\\b`, "i");
}

export function detectTargetWords(
  text: string,
  vocabulary: Pick<VocabItem, "id" | "word">[],
): string[] {
  if (!text.trim()) return [];
  const matched: string[] = [];

  for (const item of vocabulary) {
    const pattern = buildWordStemPatterns(item.word);
    if (pattern.test(text)) {
      matched.push(item.word);
    }
  }

  return matched;
}

export interface PassageToken {
  index: number;
  text: string;
  cleanWord: string;
  matchedVocabId: string | null;
  charOffset: number;
}

export function tokenizeParagraph(
  paragraph: string,
  vocabulary: Pick<VocabItem, "id" | "word">[],
  startIndex = 0,
  startCharOffset = 0,
): PassageToken[] {
  const parts = paragraph.split(/\s+/).filter(Boolean);
  const vocabLookup = vocabulary.map((item) => ({
    id: item.id,
    regex: buildWordStemPatterns(item.word),
  }));

  let runningOffset = startCharOffset;
  return parts.map((part, idx) => {
    const cleanWord = part.replace(/^[^a-zA-Z0-9'-]+|[^a-zA-Z0-9'-]+$/g, "");
    const match = vocabLookup.find((v) => cleanWord && v.regex.test(cleanWord));
    const token: PassageToken = {
      index: startIndex + idx,
      text: part,
      cleanWord,
      matchedVocabId: match ? match.id : null,
      charOffset: runningOffset,
    };
    runningOffset += part.length + 1;
    return token;
  });
}

export interface PlacementResult {
  score: number;
  total: number;
  recommendedLevel: CefrLevel;
  summary: string;
  arabicSummary: string;
}

export function scorePlacementTest(
  answers: number[],
  correctIndices: number[],
): PlacementResult {
  const total = correctIndices.length;
  let score = 0;
  for (let i = 0; i < total; i += 1) {
    if (answers[i] === correctIndices[i]) {
      score += 1;
    }
  }

  const ratio = total === 0 ? 0 : score / total;
  if (ratio <= 0.25) {
    return {
      score,
      total,
      recommendedLevel: "A2",
      summary: "Start with A2 Foundation to solidify everyday vocabulary and build speaking confidence.",
      arabicSummary: "ابدأ بمستوى A2 Foundation لتثبيت المفردات اليومية وبناء الثقة في التحدث.",
    };
  }
  if (ratio <= 0.45) {
    return {
      score,
      total,
      recommendedLevel: "B1",
      summary: "Start with B1 Core to transition from understanding simple texts into natural connected speaking.",
      arabicSummary: "ابدأ بمستوى B1 Core للانتقال من الفهم السلبي إلى التحدث المترابط بطلاقة.",
    };
  }
  if (ratio <= 0.6) {
    return {
      score,
      total,
      recommendedLevel: "B1+",
      summary: "B1+ Bridge is ideal to sharpen nuance, collocations, and self-expression.",
      arabicSummary: "مستوى B1+ Bridge مناسب تماماً لتطوير دقة التعبير واستخدام المتلازمات اللفظية.",
    };
  }
  if (ratio <= 0.75) {
    return {
      score,
      total,
      recommendedLevel: "B2",
      summary: "B2 Advanced will push your register, reasoning, and idiomatic fluency.",
      arabicSummary: "مستوى B2 Advanced سيطور أسلوبك وقدرتك على النقاش والربط بأسلوب طبيعي.",
    };
  }
  if (ratio <= 0.9) {
    return {
      score,
      total,
      recommendedLevel: "B2+",
      summary: "B2+ Near-Advanced prepares you for abstract, precise, high-level discussions.",
      arabicSummary: "مستوى B2+ Near-Advanced يجهزك للنقاشات المتقدمة والأفكار المجردة بدقة.",
    };
  }
  return {
    score,
    total,
    recommendedLevel: "C1",
    summary: "You are ready for C1 Mastery — nuanced argumentation, precision, and critical speaking.",
    arabicSummary: "أنت جاهز لمستوى C1 Mastery للتمكن من التعبير الدقيق والحجاج اللغوي المتقدم.",
  };
}
