import { describe, expect, it } from "vitest";
import {
  clampUsesCount,
  computeUnitProgress,
  detectTargetWords,
  isWordActivated,
  scorePlacementTest,
  tokenizeParagraph,
} from "@/lib/learning-logic";

describe("learning-logic", () => {
  it("clamps word uses between 0 and 5", () => {
    expect(clampUsesCount(-3)).toBe(0);
    expect(clampUsesCount(2.8)).toBe(2);
    expect(clampUsesCount(5)).toBe(5);
    expect(clampUsesCount(99)).toBe(5);
    expect(clampUsesCount(Number.NaN)).toBe(0);
  });

  it("marks a word activated only at 5 uses", () => {
    expect(isWordActivated(0)).toBe(false);
    expect(isWordActivated(4)).toBe(false);
    expect(isWordActivated(5)).toBe(true);
    expect(isWordActivated(7)).toBe(true);
  });

  it("computes dynamic unit progress for 15-word and 20-word units", () => {
    const ids15 = Array.from({ length: 15 }, (_, i) => `w${i + 1}`);
    const summary15 = computeUnitProgress(ids15, { w1: 5, w2: 3, w3: 5 });
    expect(summary15.totalWords).toBe(15);
    expect(summary15.targetTotalUses).toBe(75);
    expect(summary15.activatedWords).toBe(2);
    expect(summary15.totalUses).toBe(13);

    const ids20 = Array.from({ length: 20 }, (_, i) => `a${i + 1}`);
    const summary20 = computeUnitProgress(ids20, { a1: 5 });
    expect(summary20.targetTotalUses).toBe(100);
    expect(summary20.activatedWords).toBe(1);
    expect(summary20.percent).toBe(5);
  });

  it("detects target words and basic inflections", () => {
    const vocab = [
      { id: "1", word: "recover" },
      { id: "2", word: "setbacks" },
      { id: "3", word: "adjust" },
      { id: "4", word: "dwell" },
    ];
    const detected = detectTargetWords(
      "After facing a setback, I gradually recovered and adjusted my routine.",
      vocab,
    );
    expect(detected).toContain("recover");
    expect(detected).toContain("setbacks");
    expect(detected).toContain("adjust");
    expect(detected).not.toContain("dwell");
  });

  it("tokenizes paragraphs with clickable offsets and vocab flags", () => {
    const vocab = [{ id: "v1", word: "adapt" }];
    const tokens = tokenizeParagraph("People who adapt survive.", vocab);
    expect(tokens).toHaveLength(4);
    expect(tokens[2].cleanWord).toBe("adapt");
    expect(tokens[2].matchedVocabId).toBe("v1");
    expect(tokens[2].charOffset).toBe(11);
  });

  it("scores placement tests across CEFR bands", () => {
    const correct = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    expect(
      scorePlacementTest([1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0], correct)
        .recommendedLevel,
    ).toBe("A2");
    expect(
      scorePlacementTest([0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1], correct)
        .recommendedLevel,
    ).toBe("B1");
    expect(
      scorePlacementTest([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], correct)
        .recommendedLevel,
    ).toBe("C1");
  });
});
