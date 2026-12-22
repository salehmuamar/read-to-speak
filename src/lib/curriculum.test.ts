import { describe, expect, it } from "vitest";
import { BUILTIN_UNITS } from "@/data/curriculum/units";
import { EXTENDED_BUILTIN_UNITS } from "@/data/curriculum/units-part2";
import { GRAMMAR_LESSONS } from "@/data/curriculum/grammar";
import { CEFR_LEVELS } from "@/data/curriculum/levels";

const ALL_BUILTIN_UNITS = [...BUILTIN_UNITS, ...EXTENDED_BUILTIN_UNITS];

describe("CEFR curriculum integrity", () => {
  const grammarIds = new Set(GRAMMAR_LESSONS.map((g) => g.id));

  it("includes at least 5 regular units and 1 review unit for every CEFR level", () => {
    for (const level of CEFR_LEVELS) {
      const units = ALL_BUILTIN_UNITS.filter((u) => u.level === level.id);
      const regular = units.filter((u) => u.track !== "review");
      const reviews = units.filter((u) => u.track === "review");
      expect(regular.length, `${level.id} regular units`).toBeGreaterThanOrEqual(5);
      expect(reviews.length, `${level.id} review units`).toBeGreaterThanOrEqual(1);
    }
  });

  it("ensures all units have unique IDs, complete vocab, Arabic hints, 4 prompts, and valid grammar links", () => {
    const seenIds = new Set<string>();
    for (const unit of ALL_BUILTIN_UNITS) {
      expect(seenIds.has(unit.id), `Duplicate unit id: ${unit.id}`).toBe(false);
      seenIds.add(unit.id);

      expect(unit.passage.length).toBeGreaterThanOrEqual(2);
      expect(unit.speakingPrompts).toHaveLength(4);
      expect(unit.vocabulary.length).toBeGreaterThanOrEqual(
        unit.level === "A2" ? 20 : 15,
      );

      for (const word of unit.vocabulary) {
        expect(word.arabicHint.trim().length, `Missing Arabic hint for ${word.word}`).toBeGreaterThan(0);
        expect(word.meaning.trim().length).toBeGreaterThan(0);
        expect(word.example.trim().length).toBeGreaterThan(0);
      }

      if (unit.grammarFocus.grammarLessonId) {
        expect(
          grammarIds.has(unit.grammarFocus.grammarLessonId),
          `Invalid grammarLessonId ${unit.grammarFocus.grammarLessonId} in ${unit.id}`,
        ).toBe(true);
      }
    }
  });
});
