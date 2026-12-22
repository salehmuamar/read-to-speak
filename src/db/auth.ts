import { getDb } from "./client";
import {
  generateSessionToken,
  hashPassword,
  SESSION_TTL_DAYS,
  verifyPassword,
} from "@/lib/auth";

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  createdAt: string;
}

function ensureAuthSchema(): void {
  const db = getDb();
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);
}

export function createUserAccount(input: {
  name: string;
  email: string;
  password: string;
}): { user: PublicUser; token: string } | { error: string } {
  ensureAuthSchema();
  const db = getDb();
  const normalizedEmail = input.email.trim().toLowerCase();

  const existing = db
    .prepare(`SELECT id FROM users WHERE email = ?`)
    .get(normalizedEmail) as { id: number } | undefined;

  if (existing) {
    return { error: "An account with this email already exists." };
  }

  const { hash, salt } = hashPassword(input.password);
  const now = new Date().toISOString();

  const info = db
    .prepare(
      `INSERT INTO users (name, email, password_hash, salt, created_at)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(input.name.trim(), normalizedEmail, hash, salt, now);

  const user: PublicUser = {
    id: Number(info.lastInsertRowid),
    name: input.name.trim(),
    email: normalizedEmail,
    createdAt: now,
  };

  const token = createSession(user.id);
  return { user, token };
}

export function loginUserAccount(input: {
  email: string;
  password: string;
}): { user: PublicUser; token: string } | { error: string } {
  ensureAuthSchema();
  const db = getDb();
  const normalizedEmail = input.email.trim().toLowerCase();

  const row = db
    .prepare(
      `SELECT id, name, email, password_hash, salt, created_at
       FROM users WHERE email = ?`,
    )
    .get(normalizedEmail) as
    | {
        id: number;
        name: string;
        email: string;
        password_hash: string;
        salt: string;
        created_at: string;
      }
    | undefined;

  if (!row || !verifyPassword(input.password, row.password_hash, row.salt)) {
    return { error: "Invalid email or password." };
  }

  const token = createSession(row.id);
  return {
    user: {
      id: row.id,
      name: row.name,
      email: row.email,
      createdAt: row.created_at,
    },
    token,
  };
}

export function createSession(userId: number): string {
  ensureAuthSchema();
  const db = getDb();
  const token = generateSessionToken();
  const now = new Date();
  const expires = new Date(
    now.getTime() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
  );

  db.prepare(
    `INSERT INTO sessions (token, user_id, expires_at, created_at)
     VALUES (?, ?, ?, ?)`,
  ).run(token, userId, expires.toISOString(), now.toISOString());

  return token;
}

export function getUserBySessionToken(token: string | null): PublicUser | null {
  if (!token) return null;
  ensureAuthSchema();
  const db = getDb();

  const row = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.created_at, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`,
    )
    .get(token) as
    | {
        id: number;
        name: string;
        email: string;
        created_at: string;
        expires_at: string;
      }
    | undefined;

  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    deleteSession(token);
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    createdAt: row.created_at,
  };
}

export function deleteSession(token: string | null): void {
  if (!token) return;
  ensureAuthSchema();
  const db = getDb();
  db.prepare(`DELETE FROM sessions WHERE token = ?`).run(token);
}

export function getUserStats(userId: number): {
  totalUsers: number;
  activatedWords: number;
  unitsStudied: number;
} {
  ensureAuthSchema();
  const db = getDb();
  const totalUsersRow = db
    .prepare(`SELECT COUNT(*) as count FROM users`)
    .get() as { count: number };
  const activatedRow = db
    .prepare(`SELECT COUNT(*) as count FROM word_tracking WHERE activated = 1`)
    .get() as { count: number };
  const unitsRow = db
    .prepare(`SELECT COUNT(*) as count FROM unit_progress`)
    .get() as { count: number };

  // Keep userId referenced for future per-user partitioning reports
  void userId;

  return {
    totalUsers: totalUsersRow.count,
    activatedWords: activatedRow.count,
    unitsStudied: unitsRow.count,
  };
}
