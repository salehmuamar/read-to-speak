import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";
import type {
  AiChatMessage,
  CefrLevel,
  Locale,
  UnitData,
  UnitProgressRow,
  WordTrackingRow,
} from "@/types/curriculum";
import { clampUsesCount, isWordActivated } from "@/lib/learning-logic";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "read-to-speak.sqlite");

let dbInstance: Database.Database | null = null;

function ensureSchema(db: Database.Database): void {
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      current_level TEXT NOT NULL DEFAULT 'B1',
      locale TEXT NOT NULL DEFAULT 'en',
      streak_days INTEGER NOT NULL DEFAULT 1,
      total_sessions INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS unit_progress (
      unit_id TEXT PRIMARY KEY,
      listen_count INTEGER NOT NULL DEFAULT 0,
      shadow_count INTEGER NOT NULL DEFAULT 0,
      reading_completed INTEGER NOT NULL DEFAULT 0,
      audio_completed INTEGER NOT NULL DEFAULT 0,
      session_seconds INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS word_tracking (
      unit_id TEXT NOT NULL,
      word_id TEXT NOT NULL,
      uses_count INTEGER NOT NULL DEFAULT 0,
      activated INTEGER NOT NULL DEFAULT 0,
      example_used TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL,
      PRIMARY KEY (unit_id, word_id)
    );

    CREATE TABLE IF NOT EXISTS ai_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      unit_id TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
      content TEXT NOT NULL,
      grammar_correction TEXT,
      natural_upgrade TEXT,
      detected_words_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS custom_units (
      id TEXT PRIMARY KEY,
      level TEXT NOT NULL,
      data_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const now = new Date().toISOString();
  db.prepare(
    `INSERT OR IGNORE INTO user_profile (id, current_level, locale, streak_days, total_sessions, updated_at)
     VALUES (1, 'B1', 'en', 1, 0, ?)`,
  ).run(now);
}

export function getDb(): Database.Database {
  if (dbInstance) return dbInstance;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const db = new Database(DB_PATH);
  ensureSchema(db);
  dbInstance = db;
  return db;
}

export interface UserProfileRecord {
  currentLevel: CefrLevel;
  locale: Locale;
  streakDays: number;
  totalSessions: number;
  updatedAt: string;
}

export function getUserProfile(): UserProfileRecord {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT current_level, locale, streak_days, total_sessions, updated_at
       FROM user_profile WHERE id = 1`,
    )
    .get() as
    | {
        current_level: CefrLevel;
        locale: Locale;
        streak_days: number;
        total_sessions: number;
        updated_at: string;
      }
    | undefined;

  if (!row) {
    return {
      currentLevel: "B1",
      locale: "en",
      streakDays: 1,
      totalSessions: 0,
      updatedAt: new Date().toISOString(),
    };
  }

  return {
    currentLevel: row.current_level,
    locale: row.locale,
    streakDays: row.streak_days,
    totalSessions: row.total_sessions,
    updatedAt: row.updated_at,
  };
}

export function updateUserProfile(patch: {
  currentLevel?: CefrLevel;
  locale?: Locale;
  incrementSessions?: boolean;
}): UserProfileRecord {
  const db = getDb();
  const current = getUserProfile();
  const now = new Date().toISOString();
  const nextLevel = patch.currentLevel ?? current.currentLevel;
  const nextLocale = patch.locale ?? current.locale;
  const nextSessions = patch.incrementSessions
    ? current.totalSessions + 1
    : current.totalSessions;

  db.prepare(
    `UPDATE user_profile
     SET current_level = ?, locale = ?, total_sessions = ?, updated_at = ?
     WHERE id = 1`,
  ).run(nextLevel, nextLocale, nextSessions, now);

  return getUserProfile();
}

export function getUnitProgress(unitId: string): UnitProgressRow {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT unit_id, listen_count, shadow_count, reading_completed, audio_completed, session_seconds, updated_at
       FROM unit_progress WHERE unit_id = ?`,
    )
    .get(unitId) as
    | {
        unit_id: string;
        listen_count: number;
        shadow_count: number;
        reading_completed: number;
        audio_completed: number;
        session_seconds: number;
        updated_at: string;
      }
    | undefined;

  if (!row) {
    return {
      unitId,
      listenCount: 0,
      shadowCount: 0,
      readingCompleted: false,
      audioCompleted: false,
      sessionSeconds: 0,
      updatedAt: new Date().toISOString(),
    };
  }

  return {
    unitId: row.unit_id,
    listenCount: row.listen_count,
    shadowCount: row.shadow_count,
    readingCompleted: Boolean(row.reading_completed),
    audioCompleted: Boolean(row.audio_completed),
    sessionSeconds: row.session_seconds,
    updatedAt: row.updated_at,
  };
}

export function upsertUnitProgress(
  unitId: string,
  patch: {
    listenDelta?: number;
    shadowDelta?: number;
    readingCompleted?: boolean;
    audioCompleted?: boolean;
    sessionSeconds?: number;
  },
): UnitProgressRow {
  const db = getDb();
  const current = getUnitProgress(unitId);
  const now = new Date().toISOString();

  const listenCount = Math.max(0, current.listenCount + (patch.listenDelta ?? 0));
  const shadowCount = Math.max(0, current.shadowCount + (patch.shadowDelta ?? 0));
  const readingCompleted = patch.readingCompleted ?? current.readingCompleted;
  const audioCompleted = patch.audioCompleted ?? current.audioCompleted;
  const sessionSeconds = patch.sessionSeconds ?? current.sessionSeconds;

  db.prepare(
    `INSERT INTO unit_progress (unit_id, listen_count, shadow_count, reading_completed, audio_completed, session_seconds, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(unit_id) DO UPDATE SET
       listen_count = excluded.listen_count,
       shadow_count = excluded.shadow_count,
       reading_completed = excluded.reading_completed,
       audio_completed = excluded.audio_completed,
       session_seconds = excluded.session_seconds,
       updated_at = excluded.updated_at`,
  ).run(
    unitId,
    listenCount,
    shadowCount,
    readingCompleted ? 1 : 0,
    audioCompleted ? 1 : 0,
    Math.max(0, Math.floor(sessionSeconds)),
    now,
  );

  return getUnitProgress(unitId);
}

export function getWordTracking(unitId: string): WordTrackingRow[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT unit_id, word_id, uses_count, activated, example_used, updated_at
       FROM word_tracking WHERE unit_id = ?`,
    )
    .all(unitId) as Array<{
    unit_id: string;
    word_id: string;
    uses_count: number;
    activated: number;
    example_used: string;
    updated_at: string;
  }>;

  return rows.map((row) => ({
    unitId: row.unit_id,
    wordId: row.word_id,
    usesCount: row.uses_count,
    activated: Boolean(row.activated),
    exampleUsed: row.example_used,
    updatedAt: row.updated_at,
  }));
}

export function upsertWordTracking(
  unitId: string,
  wordId: string,
  patch: { usesCount?: number; increment?: boolean; exampleUsed?: string },
): WordTrackingRow {
  const db = getDb();
  const existing = db
    .prepare(
      `SELECT uses_count, example_used FROM word_tracking WHERE unit_id = ? AND word_id = ?`,
    )
    .get(unitId, wordId) as { uses_count: number; example_used: string } | undefined;

  const baseUses = existing?.uses_count ?? 0;
  const nextUses = clampUsesCount(
    patch.increment ? baseUses + 1 : (patch.usesCount ?? baseUses),
  );
  const activated = isWordActivated(nextUses) ? 1 : 0;
  const exampleUsed =
    patch.exampleUsed !== undefined ? patch.exampleUsed : (existing?.example_used ?? "");
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO word_tracking (unit_id, word_id, uses_count, activated, example_used, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(unit_id, word_id) DO UPDATE SET
       uses_count = excluded.uses_count,
       activated = excluded.activated,
       example_used = excluded.example_used,
       updated_at = excluded.updated_at`,
  ).run(unitId, wordId, nextUses, activated, exampleUsed, now);

  return {
    unitId,
    wordId,
    usesCount: nextUses,
    activated: Boolean(activated),
    exampleUsed,
    updatedAt: now,
  };
}

export function getAiMessages(unitId: string): AiChatMessage[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, unit_id, role, content, grammar_correction, natural_upgrade, detected_words_json, created_at
       FROM ai_messages WHERE unit_id = ? ORDER BY id ASC`,
    )
    .all(unitId) as Array<{
    id: number;
    unit_id: string;
    role: "user" | "assistant";
    content: string;
    grammar_correction: string | null;
    natural_upgrade: string | null;
    detected_words_json: string;
    created_at: string;
  }>;

  return rows.map((row) => {
    let detectedWords: string[] = [];
    try {
      const parsed: unknown = JSON.parse(row.detected_words_json);
      if (Array.isArray(parsed)) {
        detectedWords = parsed.filter((v): v is string => typeof v === "string");
      }
    } catch {
      detectedWords = [];
    }

    return {
      id: row.id,
      unitId: row.unit_id,
      role: row.role,
      content: row.content,
      grammarCorrection: row.grammar_correction,
      naturalUpgrade: row.natural_upgrade,
      detectedWords,
      createdAt: row.created_at,
    };
  });
}

export function appendAiMessage(input: {
  unitId: string;
  role: "user" | "assistant";
  content: string;
  grammarCorrection?: string | null;
  naturalUpgrade?: string | null;
  detectedWords?: string[];
}): AiChatMessage {
  const db = getDb();
  const now = new Date().toISOString();
  const detectedWords = input.detectedWords ?? [];
  const info = db
    .prepare(
      `INSERT INTO ai_messages (unit_id, role, content, grammar_correction, natural_upgrade, detected_words_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.unitId,
      input.role,
      input.content,
      input.grammarCorrection ?? null,
      input.naturalUpgrade ?? null,
      JSON.stringify(detectedWords),
      now,
    );

  return {
    id: Number(info.lastInsertRowid),
    unitId: input.unitId,
    role: input.role,
    content: input.content,
    grammarCorrection: input.grammarCorrection ?? null,
    naturalUpgrade: input.naturalUpgrade ?? null,
    detectedWords,
    createdAt: now,
  };
}

export function clearAiMessages(unitId: string): void {
  const db = getDb();
  db.prepare(`DELETE FROM ai_messages WHERE unit_id = ?`).run(unitId);
}

export function saveCustomUnit(unit: UnitData): UnitData {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO custom_units (id, level, data_json, created_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       level = excluded.level,
       data_json = excluded.data_json`,
  ).run(unit.id, unit.level, JSON.stringify(unit), now);
  return unit;
}

export function listCustomUnits(level?: CefrLevel): UnitData[] {
  const db = getDb();
  const rows = (
    level
      ? db
          .prepare(`SELECT data_json FROM custom_units WHERE level = ? ORDER BY created_at DESC`)
          .all(level)
      : db.prepare(`SELECT data_json FROM custom_units ORDER BY created_at DESC`).all()
  ) as Array<{ data_json: string }>;

  const result: UnitData[] = [];
  for (const row of rows) {
    try {
      const parsed = JSON.parse(row.data_json) as UnitData;
      result.push({ ...parsed, isCustom: true });
    } catch {
      // Skip malformed rows rather than crashing the listing
    }
  }
  return result;
}
