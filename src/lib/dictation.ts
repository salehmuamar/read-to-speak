import type { VocabItem } from "@/types/curriculum";
import { detectTargetWords } from "./learning-logic";

export type DiffStatus = "correct" | "typo" | "missing" | "extra";

export interface DiffToken {
  status: DiffStatus;
  expected?: string;
  actual?: string;
}

export interface DictationResult {
  tokens: DiffToken[];
  correctCount: number;
  typoCount: number;
  missingCount: number;
  extraCount: number;
  totalExpected: number;
  scorePercent: number;
}

export interface DictoglossResult {
  matchedWords: string[];
  missedWords: string[];
  coveragePercent: number;
  wordCount: number;
}

export function splitIntoSentences(passage: string[]): string[] {
  return passage
    .flatMap((p) => p.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [p])
    .map((s) => s.trim())
    .filter(Boolean);
}

export function normalizeWord(word: string): string {
  return word
    .toLowerCase()
    .replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, "")
    .trim();
}

export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const prev = new Array<number>(n + 1);
  const curr = new Array<number>(n + 1);

  for (let j = 0; j <= n; j += 1) prev[j] = j;

  for (let i = 1; i <= m; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j += 1) prev[j] = curr[j];
  }

  return prev[n];
}

function tokenizeDisplayWords(text: string): string[] {
  return text.split(/\s+/).map((w) => w.trim()).filter(Boolean);
}

export function buildSentenceHint(sentence: string): string {
  return tokenizeDisplayWords(sentence)
    .map((word) => {
      const clean = normalizeWord(word);
      if (clean.length <= 1) return word;
      return `${word[0]}${"_".repeat(Math.min(clean.length - 1, 6))}`;
    })
    .join(" ");
}

export function diffWords(
  expectedSentence: string,
  typedSentence: string,
): DictationResult {
  const expectedRaw = tokenizeDisplayWords(expectedSentence);
  const actualRaw = tokenizeDisplayWords(typedSentence);

  const expectedNorm = expectedRaw.map(normalizeWord);
  const actualNorm = actualRaw.map(normalizeWord);

  const m = expectedNorm.length;
  const n = actualNorm.length;

  // Compute LCS table on normalized words
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0),
  );

  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      if (expectedNorm[i] && expectedNorm[i] === actualNorm[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const rawTokens: DiffToken[] = [];
  let i = 0;
  let j = 0;

  while (i < m && j < n) {
    if (expectedNorm[i] && expectedNorm[i] === actualNorm[j]) {
      rawTokens.push({
        status: "correct",
        expected: expectedRaw[i],
        actual: actualRaw[j],
      });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rawTokens.push({ status: "missing", expected: expectedRaw[i] });
      i += 1;
    } else {
      rawTokens.push({ status: "extra", actual: actualRaw[j] });
      j += 1;
    }
  }

  while (i < m) {
    rawTokens.push({ status: "missing", expected: expectedRaw[i] });
    i += 1;
  }
  while (j < n) {
    rawTokens.push({ status: "extra", actual: actualRaw[j] });
    j += 1;
  }

  // Within each contiguous unmatched gap (missing/extra between matches),
  // pair up close typo matches (edit distance <= 2) even if another word is missing.
  const tokens: DiffToken[] = [];
  let idx = 0;
  while (idx < rawTokens.length) {
    if (rawTokens[idx].status === "correct") {
      tokens.push(rawTokens[idx]);
      idx += 1;
      continue;
    }

    const gapStart = idx;
    while (idx < rawTokens.length && rawTokens[idx].status !== "correct") {
      idx += 1;
    }
    const gap = rawTokens.slice(gapStart, idx);
    const used = new Set<number>();

    for (let a = 0; a < gap.length; a += 1) {
      if (used.has(a)) continue;
      const tA = gap[a];
      if (tA.status !== "missing") continue;

      let bestMatchIdx = -1;
      let bestDist = 3;
      const normA = normalizeWord(tA.expected ?? "");
      if (normA.length >= 3) {
        for (let b = 0; b < gap.length; b += 1) {
          if (used.has(b) || gap[b].status !== "extra") continue;
          const normB = normalizeWord(gap[b].actual ?? "");
          const dist = levenshteinDistance(normA, normB);
          if (dist < bestDist && Math.max(normA.length, normB.length) >= 3) {
            bestDist = dist;
            bestMatchIdx = b;
          }
        }
      }

      if (bestMatchIdx !== -1) {
        used.add(a);
        used.add(bestMatchIdx);
        tokens.push({
          status: "typo",
          expected: tA.expected,
          actual: gap[bestMatchIdx].actual,
        });
      }
    }

    for (let g = 0; g < gap.length; g += 1) {
      if (!used.has(g)) {
        tokens.push(gap[g]);
      }
    }
  }

  let correctCount = 0;
  let typoCount = 0;
  let missingCount = 0;
  let extraCount = 0;

  for (const token of tokens) {
    if (token.status === "correct") correctCount += 1;
    else if (token.status === "typo") typoCount += 1;
    else if (token.status === "missing") missingCount += 1;
    else extraCount += 1;
  }

  const totalExpected = m;
  const weighted = correctCount + typoCount * 0.5;
  const rawScore = totalExpected === 0 ? 0 : (weighted / totalExpected) * 100;
  const penalty = Math.min(20, extraCount * 3);
  const scorePercent = Math.max(0, Math.min(100, Math.round(rawScore - penalty)));

  return {
    tokens,
    correctCount,
    typoCount,
    missingCount,
    extraCount,
    totalExpected,
    scorePercent,
  };
}

export function evaluateDictogloss(
  typedSummary: string,
  vocabulary: Pick<VocabItem, "id" | "word">[],
): DictoglossResult {
  const matchedWords = detectTargetWords(typedSummary, vocabulary);
  const matchedSet = new Set(matchedWords.map((w) => w.toLowerCase()));
  const missedWords = vocabulary
    .map((v) => v.word)
    .filter((w) => !matchedSet.has(w.toLowerCase()));

  const coveragePercent =
    vocabulary.length === 0
      ? 0
      : Math.round((matchedWords.length / vocabulary.length) * 100);

  return {
    matchedWords,
    missedWords,
    coveragePercent,
    wordCount: tokenizeDisplayWords(typedSummary).length,
  };
}
