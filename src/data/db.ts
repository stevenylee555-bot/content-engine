/**
 * SQLite through a small typed query layer. One file: data/engine.db (ignored by git).
 */
import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

export type DB = Database.Database;

const ROOT = path.resolve(__dirname, '../..');
export const DEFAULT_DB = process.env.ENGINE_DB ?? path.join(ROOT, 'data', 'engine.db');

/** Open (or create) the database and apply any migrations not yet applied. ':memory:' for tests. */
export const openDb = (file = DEFAULT_DB): DB => {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  // Make sure log10 exists whatever SQLite build we got.
  db.function('log10', { deterministic: true }, (x: unknown) => (x == null ? null : Math.log10(Number(x))));
  migrate(db);
  return db;
};

export const migrate = (db: DB) => {
  db.exec('CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)');
  const dir = path.join(__dirname, 'migrations');
  const done = new Set(db.prepare('SELECT name FROM _migrations').pluck().all() as string[]);
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort()) {
    if (done.has(f)) continue;
    db.transaction(() => {
      db.exec(fs.readFileSync(path.join(dir, f), 'utf8'));
      db.prepare('INSERT INTO _migrations VALUES (?, ?)').run(f, new Date().toISOString());
    })();
  }
};
