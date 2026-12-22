import { Pool } from "pg";
import type {
  AiChatMessage,
  CefrLevel,
  Locale,
  UnitData,
  UnitProgressRow,
  WordTrackingRow,
} from "@/types/curriculum";
import { clampUsesCount, isWordActivated } from "@/lib/learning-logic";

let poolInstance: Pool | null = null;
let initPromise: Promise<void> | null = null;

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Add it to .env.local (e.g. postgresql://postgres:PASSWORD@localhost:5432/read_to_speak).",
    );
  }
  return url;
}

export function getPool(): Pool {
  if (!poolInstance) {
    poolInstance = new Pool({
      connectionString: getDatabaseUrl(),
      max: 10,
      idleTimeoutMillis: 30000,
    });
  }
  return poolInstance;
}

export async function ensureSchema(): Promise<Pool> {
  const pool = getPool();
  if (!initPromise) {
    initPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT NOT NULL UNIQUE,
          password_hash TEXT NOT NULL,
          salt TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS sessions (
          token TEXT PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          expires_at TIMESTAMPTZ NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);

        CREATE TABLE IF NOT EXISTS user_profile (
          user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
          current_level TEXT NOT NULL DEFAULT 'B1',
          locale TEXT NOT NULL DEFAULT 'en',
          streak_days INTEGER NOT NULL DEFAULT 1,
          total_sessions INTEGER NOT NULL DEFAULT 0,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS unit_progress (
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          unit_id TEXT NOT NULL,
          listen_count INTEGER NOT NULL DEFAULT 0,
          shadow_count INTEGER NOT NULL DEFAULT 0,
          reading_completed BOOLEAN NOT NULL DEFAULT FALSE,
          audio_completed BOOLEAN NOT NULL DEFAULT FALSE,
          session_seconds INTEGER NOT NULL DEFAULT 0,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (user_id, unit_id)
        );

        CREATE TABLE IF NOT EXISTS word_tracking (
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          unit_id TEXT NOT NULL,
          word_id TEXT NOT NULL,
          uses_count INTEGER NOT NULL DEFAULT 0,
          activated BOOLEAN NOT NULL DEFAULT FALSE,
          example_used TEXT NOT NULL DEFAULT '',
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (user_id, unit_id, word_id)
        );

        CREATE TABLE IF NOT EXISTS ai_messages (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          unit_id TEXT NOT NULL,
          role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
          content TEXT NOT NULL,
          grammar_correction TEXT,
          natural_upgrade TEXT,
          detected_words_json JSONB NOT NULL DEFAULT '[]'::jsonb,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_ai_messages_user_unit ON ai_messages(user_id, unit_id);

        CREATE TABLE IF NOT EXISTS custom_units (
          id TEXT PRIMARY KEY,
          user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
          level TEXT NOT NULL,
          data_json JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_custom_units_user_level ON custom_units(user_id, level);
      `);
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
  return pool;
}

export interface UserProfileRecord {
  currentLevel: CefrLevel;
  locale: Locale;
  streakDays: number;
  totalSessions: number;
  updatedAt: string;
}

function toIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") return value;
  return new Date().toISOString();
}

export async function getUserProfile(userId: number): Promise<UserProfileRecord> {
  const pool = await ensureSchema();
  await pool.query(
    `INSERT INTO user_profile (user_id, current_level, locale, streak_days, total_sessions, updated_at)
     VALUES ($1, 'B1', 'en', 1, 0, NOW())
     ON CONFLICT (user_id) DO NOTHING`,
    [userId],
  );

  const { rows } = await pool.query<{
    current_level: CefrLevel;
    locale: Locale;
    streak_days: number;
    total_sessions: number;
    updated_at: Date;
  }>(
    `SELECT current_level, locale, streak_days, total_sessions, updated_at
     FROM user_profile WHERE user_id = $1`,
    [userId],
  );

  const row = rows[0];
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
    updatedAt: toIso(row.updated_at),
  };
}

export async function updateUserProfile(
  userId: number,
  patch: {
    currentLevel?: CefrLevel;
    locale?: Locale;
    incrementSessions?: boolean;
  },
): Promise<UserProfileRecord> {
  const pool = await ensureSchema();
  const current = await getUserProfile(userId);
  const nextLevel = patch.currentLevel ?? current.currentLevel;
  const nextLocale = patch.locale ?? current.locale;
  const nextSessions = patch.incrementSessions
    ? current.totalSessions + 1
    : current.totalSessions;

  await pool.query(
    `UPDATE user_profile
     SET current_level = $2, locale = $3, total_sessions = $4, updated_at = NOW()
     WHERE user_id = $1`,
    [userId, nextLevel, nextLocale, nextSessions],
  );

  return getUserProfile(userId);
}

export async function getUnitProgress(
  userId: number,
  unitId: string,
): Promise<UnitProgressRow> {
  const pool = await ensureSchema();
  const { rows } = await pool.query<{
    unit_id: string;
    listen_count: number;
    shadow_count: number;
    reading_completed: boolean;
    audio_completed: boolean;
    session_seconds: number;
    updated_at: Date;
  }>(
    `SELECT unit_id, listen_count, shadow_count, reading_completed, audio_completed, session_seconds, updated_at
     FROM unit_progress WHERE user_id = $1 AND unit_id = $2`,
    [userId, unitId],
  );

  const row = rows[0];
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
    updatedAt: toIso(row.updated_at),
  };
}

export async function upsertUnitProgress(
  userId: number,
  unitId: string,
  patch: {
    listenDelta?: number;
    shadowDelta?: number;
    readingCompleted?: boolean;
    audioCompleted?: boolean;
    sessionSeconds?: number;
  },
): Promise<UnitProgressRow> {
  const pool = await ensureSchema();
  const current = await getUnitProgress(userId, unitId);

  const listenCount = Math.max(0, current.listenCount + (patch.listenDelta ?? 0));
  const shadowCount = Math.max(0, current.shadowCount + (patch.shadowDelta ?? 0));
  const readingCompleted = patch.readingCompleted ?? current.readingCompleted;
  const audioCompleted = patch.audioCompleted ?? current.audioCompleted;
  const sessionSeconds = Math.max(0, Math.floor(patch.sessionSeconds ?? current.sessionSeconds));

  await pool.query(
    `INSERT INTO unit_progress (user_id, unit_id, listen_count, shadow_count, reading_completed, audio_completed, session_seconds, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
     ON CONFLICT (user_id, unit_id) DO UPDATE SET
       listen_count = EXCLUDED.listen_count,
       shadow_count = EXCLUDED.shadow_count,
       reading_completed = EXCLUDED.reading_completed,
       audio_completed = EXCLUDED.audio_completed,
       session_seconds = EXCLUDED.session_seconds,
       updated_at = NOW()`,
    [userId, unitId, listenCount, shadowCount, readingCompleted, audioCompleted, sessionSeconds],
  );

  return getUnitProgress(userId, unitId);
}

export async function getWordTracking(
  userId: number,
  unitId: string,
): Promise<WordTrackingRow[]> {
  const pool = await ensureSchema();
  const { rows } = await pool.query<{
    unit_id: string;
    word_id: string;
    uses_count: number;
    activated: boolean;
    example_used: string;
    updated_at: Date;
  }>(
    `SELECT unit_id, word_id, uses_count, activated, example_used, updated_at
     FROM word_tracking WHERE user_id = $1 AND unit_id = $2`,
    [userId, unitId],
  );

  return rows.map((row) => ({
    unitId: row.unit_id,
    wordId: row.word_id,
    usesCount: row.uses_count,
    activated: Boolean(row.activated),
    exampleUsed: row.example_used,
    updatedAt: toIso(row.updated_at),
  }));
}

export async function upsertWordTracking(
  userId: number,
  unitId: string,
  wordId: string,
  patch: { usesCount?: number; increment?: boolean; exampleUsed?: string },
): Promise<WordTrackingRow> {
  const pool = await ensureSchema();
  const { rows } = await pool.query<{ uses_count: number; example_used: string }>(
    `SELECT uses_count, example_used
     FROM word_tracking WHERE user_id = $1 AND unit_id = $2 AND word_id = $3`,
    [userId, unitId, wordId],
  );
  const existing = rows[0];

  const baseUses = existing?.uses_count ?? 0;
  const nextUses = clampUsesCount(
    patch.increment ? baseUses + 1 : (patch.usesCount ?? baseUses),
  );
  const activated = isWordActivated(nextUses);
  const exampleUsed =
    patch.exampleUsed !== undefined ? patch.exampleUsed : (existing?.example_used ?? "");
  const now = new Date().toISOString();

  await pool.query(
    `INSERT INTO word_tracking (user_id, unit_id, word_id, uses_count, activated, example_used, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, NOW())
     ON CONFLICT (user_id, unit_id, word_id) DO UPDATE SET
       uses_count = EXCLUDED.uses_count,
       activated = EXCLUDED.activated,
       example_used = EXCLUDED.example_used,
       updated_at = NOW()`,
    [userId, unitId, wordId, nextUses, activated, exampleUsed],
  );

  return {
    unitId,
    wordId,
    usesCount: nextUses,
    activated,
    exampleUsed,
    updatedAt: now,
  };
}

export async function getAiMessages(
  userId: number,
  unitId: string,
): Promise<AiChatMessage[]> {
  const pool = await ensureSchema();
  const { rows } = await pool.query<{
    id: number;
    unit_id: string;
    role: "user" | "assistant";
    content: string;
    grammar_correction: string | null;
    natural_upgrade: string | null;
    detected_words_json: unknown;
    created_at: Date;
  }>(
    `SELECT id, unit_id, role, content, grammar_correction, natural_upgrade, detected_words_json, created_at
     FROM ai_messages WHERE user_id = $1 AND unit_id = $2 ORDER BY id ASC`,
    [userId, unitId],
  );

  return rows.map((row) => {
    const detectedWords = Array.isArray(row.detected_words_json)
      ? row.detected_words_json.filter((v): v is string => typeof v === "string")
      : [];

    return {
      id: row.id,
      unitId: row.unit_id,
      role: row.role,
      content: row.content,
      grammarCorrection: row.grammar_correction,
      naturalUpgrade: row.natural_upgrade,
      detectedWords,
      createdAt: toIso(row.created_at),
    };
  });
}

export async function appendAiMessage(
  userId: number,
  input: {
    unitId: string;
    role: "user" | "assistant";
    content: string;
    grammarCorrection?: string | null;
    naturalUpgrade?: string | null;
    detectedWords?: string[];
  },
): Promise<AiChatMessage> {
  const pool = await ensureSchema();
  const detectedWords = input.detectedWords ?? [];
  const { rows } = await pool.query<{ id: number; created_at: Date }>(
    `INSERT INTO ai_messages (user_id, unit_id, role, content, grammar_correction, natural_upgrade, detected_words_json, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, NOW())
     RETURNING id, created_at`,
    [
      userId,
      input.unitId,
      input.role,
      input.content,
      input.grammarCorrection ?? null,
      input.naturalUpgrade ?? null,
      JSON.stringify(detectedWords),
    ],
  );

  const inserted = rows[0];
  return {
    id: inserted.id,
    unitId: input.unitId,
    role: input.role,
    content: input.content,
    grammarCorrection: input.grammarCorrection ?? null,
    naturalUpgrade: input.naturalUpgrade ?? null,
    detectedWords,
    createdAt: toIso(inserted.created_at),
  };
}

export async function clearAiMessages(userId: number, unitId: string): Promise<void> {
  const pool = await ensureSchema();
  await pool.query(
    `DELETE FROM ai_messages WHERE user_id = $1 AND unit_id = $2`,
    [userId, unitId],
  );
}

export async function saveCustomUnit(userId: number, unit: UnitData): Promise<UnitData> {
  const pool = await ensureSchema();
  await pool.query(
    `INSERT INTO custom_units (id, user_id, level, data_json, created_at)
     VALUES ($1, $2, $3, $4::jsonb, NOW())
     ON CONFLICT (id) DO UPDATE SET
       level = EXCLUDED.level,
       data_json = EXCLUDED.data_json`,
    [unit.id, userId, unit.level, JSON.stringify(unit)],
  );
  return unit;
}

export async function listCustomUnits(
  options?: { userId?: number; level?: CefrLevel },
): Promise<UnitData[]> {
  const pool = await ensureSchema();
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (options?.userId !== undefined) {
    params.push(options.userId);
    conditions.push(`user_id = $${params.length}`);
  }
  if (options?.level) {
    params.push(options.level);
    conditions.push(`level = $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const { rows } = await pool.query<{ data_json: UnitData }>(
    `SELECT data_json FROM custom_units ${whereClause} ORDER BY created_at DESC`,
    params,
  );

  return rows.map((row) => ({ ...row.data_json, isCustom: true }));
}
