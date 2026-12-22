import { levenshteinDistance, normalizeWord } from "./dictation";

export type PhonemeStatus = "clear" | "close" | "missed";

export interface WordPronunciationItem {
  expected: string;
  heard: string | null;
  status: PhonemeStatus;
  tip?: string;
}

export interface PronunciationReport {
  overallScore: number;
  clearCount: number;
  closeCount: number;
  missedCount: number;
  words: WordPronunciationItem[];
  coachingTips: string[];
}

const CONFUSION_TIPS: Array<{
  check: (expected: string, heard: string) => boolean;
  tip: string;
}> = [
  {
    check: (e, h) =>
      (e.includes("p") && h.includes("b")) ||
      (e.includes("b") && h.includes("p")),
    tip: "Contrast /p/ (strong puff of air, voiceless) vs /b/ (voiced lips).",
  },
  {
    check: (e, h) =>
      (e.includes("v") && h.includes("f")) ||
      (e.includes("f") && h.includes("v")),
    tip: "Contrast /v/ (vibrating throat, upper teeth on lower lip) vs /f/ (air only).",
  },
  {
    check: (e, h) =>
      e.includes("th") && (h.includes("s") || h.includes("t") || h.includes("d") || h.includes("z")),
    tip: "For 'th' (/θ/ or /ð/), place the tip of your tongue lightly between your teeth.",
  },
  {
    check: (e, h) => e.endsWith("ed") && !h.endsWith("ed"),
    tip: "Finish past-tense '-ed' endings gently (/t/, /d/, or /ɪd/) so the tense stays clear.",
  },
  {
    check: (e, h) => e.endsWith("s") && !h.endsWith("s"),
    tip: "Watch final '-s' sounds on plurals and third-person singular verbs.",
  },
];

function findTip(expected: string, heard: string): string | undefined {
  const e = normalizeWord(expected);
  const h = normalizeWord(heard);
  for (const rule of CONFUSION_TIPS) {
    if (rule.check(e, h)) return rule.tip;
  }
  return undefined;
}

export function evaluatePronunciation(
  expectedText: string,
  spokenTranscript: string,
): PronunciationReport {
  const expectedRaw = expectedText.split(/\s+/).filter(Boolean);
  const heardRaw = spokenTranscript.split(/\s+/).filter(Boolean);

  const expectedNorm = expectedRaw.map(normalizeWord).filter(Boolean);
  const heardNorm = heardRaw.map(normalizeWord).filter(Boolean);

  const words: WordPronunciationItem[] = [];
  const tipSet = new Set<string>();
  const usedHeard = new Set<number>();

  let clearCount = 0;
  let closeCount = 0;
  let missedCount = 0;

  for (let i = 0; i < expectedNorm.length; i += 1) {
    const exp = expectedNorm[i];
    const displayExp = expectedRaw[i] ?? exp;

    // 1) Exact match anywhere nearby
    const exactIdx = heardNorm.findIndex(
      (h, idx) => !usedHeard.has(idx) && h === exp,
    );
    if (exactIdx !== -1) {
      usedHeard.add(exactIdx);
      clearCount += 1;
      words.push({
        expected: displayExp,
        heard: heardRaw[exactIdx],
        status: "clear",
      });
      continue;
    }

    // 2) Close phonetic/spelling match (edit distance <= 2)
    let bestIdx = -1;
    let bestDist = 3;
    for (let j = 0; j < heardNorm.length; j += 1) {
      if (usedHeard.has(j)) continue;
      const dist = levenshteinDistance(exp, heardNorm[j]);
      if (dist < bestDist && Math.max(exp.length, heardNorm[j].length) >= 3) {
        bestDist = dist;
        bestIdx = j;
      }
    }

    if (bestIdx !== -1) {
      usedHeard.add(bestIdx);
      closeCount += 1;
      const tip = findTip(exp, heardNorm[bestIdx]);
      if (tip) tipSet.add(tip);
      words.push({
        expected: displayExp,
        heard: heardRaw[bestIdx],
        status: "close",
        tip,
      });
      continue;
    }

    missedCount += 1;
    words.push({
      expected: displayExp,
      heard: null,
      status: "missed",
    });
  }

  const total = expectedNorm.length;
  const score =
    total === 0 ? 0 : Math.round(((clearCount + closeCount * 0.55) / total) * 100);

  return {
    overallScore: Math.max(0, Math.min(100, score)),
    clearCount,
    closeCount,
    missedCount,
    words,
    coachingTips: Array.from(tipSet),
  };
}
