import { describe, expect, it } from "vitest";
import { evaluatePronunciation } from "./pronunciation";

describe("pronunciation scoring engine", () => {
  it("scores a clear spoken match at 100%", () => {
    const report = evaluatePronunciation(
      "People recover from setbacks.",
      "people recover from setbacks",
    );
    expect(report.overallScore).toBe(100);
    expect(report.clearCount).toBe(4);
    expect(report.closeCount).toBe(0);
    expect(report.missedCount).toBe(0);
  });

  it("detects Arabic-speaker phonetic confusions (p/b, v/f, th/s) and adds coaching tips", () => {
    const report = evaluatePronunciation(
      "Please think very carefully.",
      "blease sink fery carefully",
    );
    expect(report.clearCount).toBe(1);
    expect(report.closeCount).toBe(3);
    expect(report.coachingTips.length).toBeGreaterThanOrEqual(2);
    expect(report.overallScore).toBeGreaterThan(50);
    expect(report.overallScore).toBeLessThan(100);
  });

  it("marks missing words clearly", () => {
    const report = evaluatePronunciation(
      "Resilience takes daily practice.",
      "Resilience practice",
    );
    expect(report.clearCount).toBe(2);
    expect(report.missedCount).toBe(2);
    expect(report.overallScore).toBe(50);
  });
});
