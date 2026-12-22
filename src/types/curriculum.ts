export type CefrLevel = "A2" | "B1" | "B1+" | "B2" | "B2+" | "C1";

export type Locale = "en" | "ar";

export type UnitTrack = "core" | "continuation" | "review";

export interface VocabItem {
  id: string;
  word: string;
  partOfSpeech: string;
  meaning: string;
  arabicHint: string;
  example: string;
}

export interface GrammarFocus {
  title: string;
  arabicTitle: string;
  explanation: string;
  arabicExplanation: string;
  examples: string[];
  grammarLessonId?: string;
}

export interface UnitData {
  id: string;
  number: number;
  label: string;
  level: CefrLevel;
  track: UnitTrack;
  topic: string;
  title: string;
  estimatedAudioSeconds: number;
  durationMinutes: number;
  grammarFocus: GrammarFocus;
  passage: string[];
  vocabulary: VocabItem[];
  speakingPrompts: string[];
  recyclesUnitIds?: string[];
  isCustom?: boolean;
}

export interface LevelInfo {
  id: CefrLevel;
  name: string;
  arabicName: string;
  subtitle: string;
  arabicSubtitle: string;
  totalUnits: number;
  wordsPerUnit: number;
  books: [string, string];
  previewUnitId: string;
  colorClass: string;
}

export interface GrammarLesson {
  id: string;
  bookNumber: number;
  level: CefrLevel;
  title: string;
  arabicTitle: string;
  summary: string;
  arabicSummary: string;
  pattern: string;
  examples: { sentence: string; note: string }[];
  commonMistake: { wrong: string; right: string; tip: string };
}

export interface WordTrackingRow {
  unitId: string;
  wordId: string;
  usesCount: number;
  activated: boolean;
  exampleUsed: string;
  updatedAt: string;
}

export interface UnitProgressRow {
  unitId: string;
  listenCount: number;
  shadowCount: number;
  readingCompleted: boolean;
  audioCompleted: boolean;
  sessionSeconds: number;
  updatedAt: string;
}

export interface AiChatMessage {
  id: number;
  unitId: string;
  role: "user" | "assistant";
  content: string;
  grammarCorrection?: string | null;
  naturalUpgrade?: string | null;
  detectedWords: string[];
  createdAt: string;
}

export interface AiPartnerResponse {
  naturalReply: string;
  grammarCorrection: string | null;
  naturalUpgrade: string | null;
  detectedWords: string[];
  mode: "gemini" | "openai" | "local";
}

export interface PlacementQuestion {
  id: string;
  level: CefrLevel;
  sentence: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}
