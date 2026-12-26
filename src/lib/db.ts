import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { SCHEMA_SQL } from "./schema";

type GlobalWithDb = typeof globalThis & { __examprepDb?: DatabaseSync; __examprepDbPath?: string };

let currentDbPath: string | null = null;

/**
 * The SQLite file is created at build time and read at runtime.
 * On Vercel the build container can write to the project folder, but a deployed
 * function bundle is read-only. In that case the site works on a copy in /tmp so
 * reads (and form submissions for the life of the instance) still work.
 */
function resolveDbPath(): string {
  if (process.env.DATABASE_PATH) return process.env.DATABASE_PATH;

  const projectDb = path.join(process.cwd(), "data", "examprep.db");
  if (!process.env.VERCEL) return projectDb;

  try {
    const dir = path.dirname(projectDb);
    if (fs.existsSync(dir) && fs.existsSync(projectDb)) {
      fs.accessSync(dir, fs.constants.W_OK);
      return projectDb;
    }
  } catch {
    // The bundle is read-only. Use a copy in the temporary folder instead.
  }

  const tmpDb = path.join(os.tmpdir(), "examprep.db");
  if (!fs.existsSync(tmpDb) && fs.existsSync(projectDb)) {
    fs.copyFileSync(projectDb, tmpDb);
  }
  return tmpDb;
}

export function initSchema(db: DatabaseSync): void {
  db.exec(SCHEMA_SQL);
}

export function getDb(): DatabaseSync {
  const globalRef = globalThis as GlobalWithDb;
  if (globalRef.__examprepDb) return globalRef.__examprepDb;

  const dbPath = resolveDbPath();
  currentDbPath = dbPath;
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  initSchema(db);
  globalRef.__examprepDb = db;
  globalRef.__examprepDbPath = dbPath;
  return db;
}

export function getDbPath(): string {
  return currentDbPath ?? resolveDbPath();
}

export function parseJsonArray(value: unknown): number[] {
  if (typeof value !== "string") return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed.map((item) => Number(item)).filter((item) => Number.isFinite(item));
  } catch {
    // Ignore malformed JSON and return an empty list.
  }
  return [];
}

export function nowIso(): string {
  return new Date().toISOString();
}
