import { ensureSchema } from "./client";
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

function toIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") return value;
  return new Date().toISOString();
}

export async function createUserAccount(input: {
  name: string;
  email: string;
  password: string;
}): Promise<{ user: PublicUser; token: string } | { error: string }> {
  const pool = await ensureSchema();
  const normalizedEmail = input.email.trim().toLowerCase();

  const existing = await pool.query<{ id: number }>(
    `SELECT id FROM users WHERE email = $1`,
    [normalizedEmail],
  );
  if (existing.rows.length > 0) {
    return { error: "An account with this email already exists." };
  }

  const { hash, salt } = hashPassword(input.password);
  const trimmedName = input.name.trim();

  const { rows } = await pool.query<{
    id: number;
    name: string;
    email: string;
    created_at: Date;
  }>(
    `INSERT INTO users (name, email, password_hash, salt, created_at)
     VALUES ($1, $2, $3, $4, NOW())
     RETURNING id, name, email, created_at`,
    [trimmedName, normalizedEmail, hash, salt],
  );

  const row = rows[0];
  const user: PublicUser = {
    id: row.id,
    name: row.name,
    email: row.email,
    createdAt: toIso(row.created_at),
  };

  await pool.query(
    `INSERT INTO user_profile (user_id, current_level, locale, streak_days, total_sessions, updated_at)
     VALUES ($1, 'B1', 'en', 1, 0, NOW())
     ON CONFLICT (user_id) DO NOTHING`,
    [user.id],
  );

  const token = await createSession(user.id);
  return { user, token };
}

export async function loginUserAccount(input: {
  email: string;
  password: string;
}): Promise<{ user: PublicUser; token: string } | { error: string }> {
  const pool = await ensureSchema();
  const normalizedEmail = input.email.trim().toLowerCase();

  const { rows } = await pool.query<{
    id: number;
    name: string;
    email: string;
    password_hash: string;
    salt: string;
    created_at: Date;
  }>(
    `SELECT id, name, email, password_hash, salt, created_at
     FROM users WHERE email = $1`,
    [normalizedEmail],
  );

  const row = rows[0];
  if (!row || !verifyPassword(input.password, row.password_hash, row.salt)) {
    return { error: "Invalid email or password." };
  }

  const token = await createSession(row.id);
  return {
    user: {
      id: row.id,
      name: row.name,
      email: row.email,
      createdAt: toIso(row.created_at),
    },
    token,
  };
}

export async function createSession(userId: number): Promise<string> {
  const pool = await ensureSchema();
  const token = generateSessionToken();
  const expires = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  await pool.query(
    `INSERT INTO sessions (token, user_id, expires_at, created_at)
     VALUES ($1, $2, $3, NOW())`,
    [token, userId, expires.toISOString()],
  );

  return token;
}

export async function getUserBySessionToken(
  token: string | null,
): Promise<PublicUser | null> {
  if (!token) return null;
  const pool = await ensureSchema();

  const { rows } = await pool.query<{
    id: number;
    name: string;
    email: string;
    created_at: Date;
    expires_at: Date;
  }>(
    `SELECT u.id, u.name, u.email, u.created_at, s.expires_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token = $1`,
    [token],
  );

  const row = rows[0];
  if (!row) return null;

  if (new Date(row.expires_at).getTime() <= Date.now()) {
    await deleteSession(token);
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    createdAt: toIso(row.created_at),
  };
}

export async function deleteSession(token: string | null): Promise<void> {
  if (!token) return;
  const pool = await ensureSchema();
  await pool.query(`DELETE FROM sessions WHERE token = $1`, [token]);
}

export async function getUserStats(userId: number): Promise<{
  totalUsers: number;
  activatedWords: number;
  unitsStudied: number;
}> {
  const pool = await ensureSchema();
  const [totalRes, activatedRes, unitsRes] = await Promise.all([
    pool.query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM users`),
    pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM word_tracking WHERE user_id = $1 AND activated = TRUE`,
      [userId],
    ),
    pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM unit_progress WHERE user_id = $1`,
      [userId],
    ),
  ]);

  return {
    totalUsers: Number(totalRes.rows[0]?.count ?? 0),
    activatedWords: Number(activatedRes.rows[0]?.count ?? 0),
    unitsStudied: Number(unitsRes.rows[0]?.count ?? 0),
  };
}
