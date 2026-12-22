import { describe, expect, it } from "vitest";
import {
  buildSentenceHint,
  diffWords,
  evaluateDictogloss,
  levenshteinDistance,
  splitIntoSentences,
} from "./dictation";

describe("dictation engine", () => {
  it("splits passages into individual sentences cleanly", () => {
    const sentences = splitIntoSentences([
      "First sentence. Second sentence!",
      "Third sentence?",
    ]);
    expect(sentences).toEqual([
      "First sentence.",
      "Second sentence!",
      "Third sentence?",
    ]);
  });

  it("computes levenshtein edit distance accurately", () => {
    expect(levenshteinDistance("recover", "recover")).toBe(0);
    expect(levenshteinDistance("recover", "recovr")).toBe(1);
    expect(levenshteinDistance("gradually", "gradualy")).toBe(1);
  });

  it("scores an exact match at 100% ignoring punctuation and case", () => {
    const res = diffWords(
      "People recover well from setbacks.",
      "people recover well from setbacks",
    );
    expect(res.scorePercent).toBe(100);
    expect(res.correctCount).toBe(5);
    expect(res.missingCount).toBe(0);
    expect(res.extraCount).toBe(0);
  });

  it("detects missing words, extra words, and close typos", () => {
    const res = diffWords(
      "They gradually adapt to change.",
      "They gradualy to very change",
    );
    expect(res.typoCount).toBe(1);
    expect(res.missingCount).toBe(1);
    expect(res.extraCount).toBe(1);
    expect(res.scorePercent).toBeLessThan(100);
    expect(res.scorePercent).toBeGreaterThan(30);
  });

  it("generates first-letter hints for sentences", () => {
    const hint = buildSentenceHint("Keep learning every day.");
    expect(hint).toBe("K___ l______ e____ d__");
  });

  it("evaluates dictogloss target word coverage", () => {
    const vocab = [
      { id: "1", word: "solitude" },
      { id: "2", word: "clarity" },
      { id: "3", word: "recharge" },
      { id: "4", word: "anxious" },
    ];
    const res = evaluateDictogloss(
      "Spending quiet solitude helps me gain clarity and recharge.",
      vocab,
    );
    expect(res.matchedWords).toEqual(["solitude", "clarity", "recharge"]);
    expect(res.missedWords).toEqual(["anxious"]);
    expect(res.coveragePercent).toBe(75);
  });
});
