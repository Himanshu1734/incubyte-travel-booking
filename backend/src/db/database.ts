import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { runMigrations } from './migrations.js';

export function createDatabaseConnection(databasePath: string): DatabaseSync {
  const isInMemory = databasePath === ':memory:';

  if (!isInMemory) {
    const directory = path.dirname(databasePath);
    fs.mkdirSync(directory, { recursive: true });
  }

  const db = new DatabaseSync(databasePath);
  db.exec('PRAGMA foreign_keys = ON;');

  if (!isInMemory) {
    db.exec('PRAGMA journal_mode = WAL;');
  }

  return db;
}

export function initializeDatabase(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS app_metadata (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  runMigrations(db);
}
