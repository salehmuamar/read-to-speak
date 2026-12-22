import { z } from "zod";
import type { AiPartnerResponse, CefrLevel, UnitData } from "@/types/curriculum";
import { detectTargetWords } from "@/lib/learning-logic";

const AiJsonSchema = z.object({
  naturalReply: z.string().min(1),
  grammarCorrection: z.string().nullable().optional(),
  naturalUpgrade: z.string().nullable().optional(),
});

function buildLocalGrammarCheck(userMessage: string): {
  grammarCorrection: string | null;
  naturalUpgrade: string | null;
} {
  const checks: Array<{ regex: RegExp; fix: string; tip: string }> = [
    {
      regex: /\bi\s+am\s+agree\b/i,
      fix: "Replace 'I am agree' with 'I agree'.",
      tip: "'Agree' is a verb, not an adjective.",
    },
    {
      regex: /\bdidn'?t\s+went\b/i,
      fix: "Replace 'didn't went' with 'didn't go'.",
      tip: "After 'didn't', use the base verb.",
    },
    {
      regex: /\bmore\s+better\b/i,
      fix: "Replace 'more better' with 'better' or 'much better'.",
      tip: "Avoid double comparatives.",
    },
    {
      regex: /\bhe\s+don'?t\b|\bshe\s+don'?t\b/i,
      fix: "Use 'doesn't' with 'he' or 'she'.",
      tip: "Third-person singular takes 'doesn't'.",
    },
    {
      regex: /\b,?\s*however\s+[a-z]/i,
      fix: "Start a new sentence before 'However,' (e.g., '. However, ...').",
      tip: "Put a period before 'However' and a comma right after it.",
    },
    {
      regex: /\bexplain\s+me\b/i,
      fix: "Use 'explain to me' instead of 'explain me'.",
      tip: "Say 'explain something to someone'.",
    },
    {
      regex: /\bif\s+i\s+will\b/i,
      fix: "In 'if' clauses, use present tense: 'If I have/do...' instead of 'If I will'.",
      tip: "Keep 'will' in the result clause only.",
    },
  ];

  const foundFixes: string[] = [];
  for (const check of checks) {
    if (check.regex.test(userMessage)) {
      foundFixes.push(`${check.fix} (${check.tip})`);
    }
  }

  const trimmed = userMessage.trim();
  const startsLower = /^[a-z]/.test(trimmed);
  if (startsLower) {
    foundFixes.push("Capitalize the first letter of your sentence for cleaner writing.");
  }

  const grammarCorrection = foundFixes.length > 0 ? foundFixes.join(" ") : null;

  let naturalUpgrade: string | null = null;
  if (trimmed.length >= 12) {
    const base = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
    const ended = /[.!?]$/.test(base) ? base : `${base}.`;
    naturalUpgrade = `In my experience, ${ended.charAt(0).toLowerCase()}${ended.slice(1)}`;
  }

  return { grammarCorrection, naturalUpgrade };
}

function buildLocalCoachReply(
  unit: UnitData,
  userMessage: string,
  detectedWords: string[],
): AiPartnerResponse {
  const { grammarCorrection, naturalUpgrade } = buildLocalGrammarCheck(userMessage);
  const lower = userMessage.toLowerCase();

  let naturalReply: string;
  if (lower.includes("quiz") || lower.includes("speaking prompt")) {
    const prompt = unit.speakingPrompts[0] ?? "Tell me what you learned from this unit.";
    naturalReply = `Great — let's do a quick speaking prompt from "${unit.title}": "${prompt}" Try to include 2 or 3 target words in your answer!`;
  } else if (lower.includes("review my vocabulary")) {
    const sample = unit.vocabulary
      .slice(0, 3)
      .map((w) => `"${w.word}" (${w.meaning})`)
      .join(", ");
    naturalReply = `Let's activate your vocabulary from "${unit.title}"! Try writing or speaking one personal sentence using any of these: ${sample}.`;
  } else if (detectedWords.length > 0) {
    const unused = unit.vocabulary
      .map((w) => w.word)
      .filter((w) => !detectedWords.includes(w))
      .slice(0, 2);
    const nextHint =
      unused.length > 0
        ? ` Now challenge yourself to include "${unused.join('" or "')}" in your next reply.`
        : "";
    naturalReply = `Awesome work! You naturally used ${detectedWords.map((w) => `"${w}"`).join(", ")} — I've credited them in your Word Tracking Grid.${nextHint} Tell me a bit more about your example!`;
  } else {
    const suggest = unit.vocabulary
      .slice(0, 2)
      .map((w) => `"${w.word}"`)
      .join(" and ");
    naturalReply = `That's a thoughtful point! To move words from passive to active, try saying that idea again using ${suggest}. What made you think about it that way?`;
  }

  return {
    naturalReply,
    grammarCorrection,
    naturalUpgrade,
    detectedWords,
    mode: "local",
  };
}

function extractJsonObject(raw: string): unknown {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("No JSON object found in model output");
  }
  return JSON.parse(raw.slice(start, end + 1));
}

async function callGeminiJson(prompt: string): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json", temperature: 0.7 },
    }),
  });

  if (!res.ok) return null;
  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
}

async function callOpenAiJson(prompt: string): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "Return strictly valid JSON only." },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    }),
  });

  if (!res.ok) return null;
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return data.choices?.[0]?.message?.content ?? null;
}

export async function runAiStudyPartner(
  unit: UnitData,
  userMessage: string,
): Promise<AiPartnerResponse> {
  const detectedWords = detectTargetWords(userMessage, unit.vocabulary);
  const vocabList = unit.vocabulary.map((v) => `${v.word} (${v.partOfSpeech})`).join(", ");

  const prompt = [
    `You are the "Read to Speak AI Study Partner" coaching an Arabic-speaking learner at CEFR level ${unit.level}.`,
    `Current unit: "${unit.title}" (topic: ${unit.topic}).`,
    `Target vocabulary: ${vocabList}.`,
    `Grammar focus: ${unit.grammarFocus.title}.`,
    `Learner said: "${userMessage}"`,
    `Respond in strict JSON with keys:`,
    `- "naturalReply": encouraging 2-3 sentence conversational reply with a follow-up question inviting use of unused target words.`,
    `- "grammarCorrection": concise correction of any grammar mistakes (or null if none).`,
    `- "naturalUpgrade": a more natural native-like phrasing of the learner's idea.`,
  ].join("\n");

  try {
    const geminiText = await callGeminiJson(prompt);
    if (geminiText) {
      const parsed = AiJsonSchema.parse(extractJsonObject(geminiText));
      return {
        naturalReply: parsed.naturalReply,
        grammarCorrection: parsed.grammarCorrection ?? null,
        naturalUpgrade: parsed.naturalUpgrade ?? null,
        detectedWords,
        mode: "gemini",
      };
    }

    const openAiText = await callOpenAiJson(prompt);
    if (openAiText) {
      const parsed = AiJsonSchema.parse(extractJsonObject(openAiText));
      return {
        naturalReply: parsed.naturalReply,
        grammarCorrection: parsed.grammarCorrection ?? null,
        naturalUpgrade: parsed.naturalUpgrade ?? null,
        detectedWords,
        mode: "openai",
      };
    }
  } catch {
    // Fall back safely to local coach mode if external LLM call fails or returns invalid JSON
  }

  return buildLocalCoachReply(unit, userMessage, detectedWords);
}

const GeneratedUnitPayloadSchema = z.object({
  title: z.string().min(2),
  topic: z.string().min(2),
  grammarFocus: z.object({
    title: z.string().min(2),
    arabicTitle: z.string().min(2),
    explanation: z.string().min(2),
    arabicExplanation: z.string().min(2),
    examples: z.array(z.string()).min(1),
  }),
  passage: z.array(z.string().min(5)).min(3),
  vocabulary: z
    .array(
      z.object({
        word: z.string().min(1),
        partOfSpeech: z.string().min(1),
        meaning: z.string().min(1),
        arabicHint: z.string().min(1),
        example: z.string().min(1),
      }),
    )
    .min(6),
  speakingPrompts: z.array(z.string().min(5)).min(4),
});

export async function generateCustomUnit(
  level: CefrLevel,
  topic: string,
): Promise<{ unit: UnitData; mode: "gemini" | "openai" | "local" }> {
  const safeSlug = topic
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 28) || "custom";
  const unitId = `custom-${level.toLowerCase().replace("+", "plus")}-${safeSlug}-${Date.now().toString(36)}`;

  const prompt = [
    `Create a complete "Read to Speak" English learning unit for CEFR level ${level} about "${topic}".`,
    `Return strictly valid JSON with:`,
    `{ "title", "topic", "grammarFocus": { "title", "arabicTitle", "explanation", "arabicExplanation", "examples": [2 strings] }, "passage": [4 paragraphs weaving all vocabulary], "vocabulary": [15 objects with word, partOfSpeech, meaning, arabicHint, example], "speakingPrompts": [4 personal open-ended questions] }`,
  ].join("\n");

  const buildUnit = (
    payload: z.infer<typeof GeneratedUnitPayloadSchema>,
  ): UnitData => ({
    id: unitId,
    number: 99,
    label: "AI",
    level,
    track: "core",
    topic: payload.topic,
    title: payload.title,
    estimatedAudioSeconds: 70,
    durationMinutes: 45,
    grammarFocus: payload.grammarFocus,
    passage: payload.passage,
    vocabulary: payload.vocabulary.slice(0, 15).map((item, idx) => ({
      id: `${unitId}-w${idx + 1}`,
      ...item,
    })),
    speakingPrompts: payload.speakingPrompts.slice(0, 4),
    isCustom: true,
  });

  try {
    const geminiText = await callGeminiJson(prompt);
    if (geminiText) {
      const parsed = GeneratedUnitPayloadSchema.parse(extractJsonObject(geminiText));
      return { unit: buildUnit(parsed), mode: "gemini" };
    }

    const openAiText = await callOpenAiJson(prompt);
    if (openAiText) {
      const parsed = GeneratedUnitPayloadSchema.parse(extractJsonObject(openAiText));
      return { unit: buildUnit(parsed), mode: "openai" };
    }
  } catch {
    // Fall back safely to structured local template unit
  }

  const localUnit: UnitData = {
    id: unitId,
    number: 99,
    label: "AI",
    level,
    track: "core",
    topic,
    title: `Thinking clearly about ${topic}`,
    estimatedAudioSeconds: 60,
    durationMinutes: 45,
    grammarFocus: {
      title: "Contrast with 'but' and 'however'",
      arabicTitle: "التباين باستخدام 'but' و 'however'",
      explanation: "Use 'but' within one sentence and 'However,' at the start of a new sentence to compare two perspectives.",
      arabicExplanation: "استخدم 'but' داخل جملة واحدة و'However,' في بداية جملة جديدة للمقارنة بين وجهتي نظر.",
      examples: [
        `${topic} sounds simple at first, but it involves deeper habits.`,
        `People often rush through ${topic}. However, deliberate practice creates real progress.`,
      ],
      grammarLessonId: "contrast-but-however",
    },
    passage: [
      `When people talk about ${topic}, they often assume that success comes from a single dramatic moment.`,
      `However, genuine progress usually grows through steady, deliberate daily practice and an honest willingness to adapt.`,
      `If you approach ${topic} with curiosity instead of pressure, you gradually build clarity, confidence, and lasting consistency.`,
    ],
    vocabulary: [
      { id: `${unitId}-w1`, word: "deliberate", partOfSpeech: "adjective", meaning: "Done consciously and intentionally", arabicHint: "مقصود / مدروس", example: "Deliberate practice speeds up learning." },
      { id: `${unitId}-w2`, word: "perspective", partOfSpeech: "noun", meaning: "A particular way of viewing a topic", arabicHint: "منظور / وجهة نظر", example: "Listening carefully widens your perspective." },
      { id: `${unitId}-w3`, word: "assume", partOfSpeech: "verb", meaning: "Suppose something is true without checking", arabicHint: "يفترض", example: "Never assume you know the full story." },
      { id: `${unitId}-w4`, word: "steady", partOfSpeech: "adjective", meaning: "Regular, balanced, and reliable over time", arabicHint: "ثابت / مستقر", example: "Steady effort beats random bursts." },
      { id: `${unitId}-w5`, word: "willingness", partOfSpeech: "noun", meaning: "Readiness to do something happily", arabicHint: "استعداد / رغبة", example: "Growth starts with willingness to learn." },
      { id: `${unitId}-w6`, word: "curiosity", partOfSpeech: "noun", meaning: "A strong desire to learn and explore", arabicHint: "فضول إيجابي", example: "Curiosity turns study into discovery." },
      { id: `${unitId}-w7`, word: "pressure", partOfSpeech: "noun", meaning: "Mental stress caused by high demands", arabicHint: "ضغط نفسي", example: "Too much pressure hurts creativity." },
      { id: `${unitId}-w8`, word: "confidence", partOfSpeech: "noun", meaning: "Belief in your ability to succeed", arabicHint: "ثقة بالنفس", example: "Speaking daily builds confidence." },
      { id: `${unitId}-w9`, word: "lasting", partOfSpeech: "adjective", meaning: "Continuing for a long time", arabicHint: "دائم / مستمر", example: "Small habits create lasting change." },
      { id: `${unitId}-w10`, word: "adapt", partOfSpeech: "verb", meaning: "Adjust smoothly to new conditions", arabicHint: "يتكيف", example: "Good learners adapt their plan quickly." },
      { id: `${unitId}-w11`, word: "clarity", partOfSpeech: "noun", meaning: "Clearness of thought and expression", arabicHint: "وضوح", example: "Speaking aloud brings clarity." },
      { id: `${unitId}-w12`, word: "consistency", partOfSpeech: "noun", meaning: "Doing something regularly without quitting", arabicHint: "الاستمرارية", example: "Consistency turns effort into fluency." },
    ],
    speakingPrompts: [
      `What is the biggest misconception people have about ${topic}?`,
      `Describe one personal experience that changed your perspective on ${topic}.`,
      `How do you stay steady and avoid unnecessary pressure when working on ${topic}?`,
      `What single habit would create lasting progress in ${topic} over the next 30 days?`,
    ],
    isCustom: true,
  };

  return { unit: localUnit, mode: "local" };
}
