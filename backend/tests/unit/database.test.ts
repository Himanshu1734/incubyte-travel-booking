import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { createDatabaseConnection, initializeDatabase } from '../../src/db/database.js';

describe('SQLite Database Foundation (node:sqlite)', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    for (const dir of tempDirs.splice(0)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  function createTempDbPath(): string {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'travel-booking-db-'));
    tempDirs.push(dir);
    return path.join(dir, 'nested', 'test.sqlite');
  }

  it('enables foreign key enforcement on new connections', () => {
    const db = createDatabaseConnection(':memory:');
    try {
      const result = db.prepare('PRAGMA foreign_keys;').get() as { foreign_keys: number };
      expect(result.foreign_keys).toBe(1);
    } finally {
      db.close();
    }
  });

  it('initializes foundation metadata idempotently and persists across reconnections', () => {
    const dbPath = createTempDbPath();

    const firstConn = createDatabaseConnection(dbPath);
    try {
      initializeDatabase(firstConn);
      initializeDatabase(firstConn);

      firstConn
        .prepare(
          `INSERT INTO app_metadata (key, value, updated_at)
           VALUES (?, ?, ?)
           ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
        )
        .run('schema_version', '1', '2026-12-11T00:00:00.000Z');
    } finally {
      firstConn.close();
    }

    expect(fs.existsSync(dbPath)).toBe(true);

    const secondConn = createDatabaseConnection(dbPath);
    try {
      const row = secondConn
        .prepare('SELECT value FROM app_metadata WHERE key = ?')
        .get('schema_version') as { value: string } | undefined;

      expect(row?.value).toBe('1');
    } finally {
      secondConn.close();
    }
  });

  it('rejects foreign key violations when foreign keys are enabled', () => {
    const db = createDatabaseConnection(':memory:');
    try {
      db.exec(`
        CREATE TABLE parent_items (id INTEGER PRIMARY KEY);
        CREATE TABLE child_items (
          id INTEGER PRIMARY KEY,
          parent_id INTEGER NOT NULL REFERENCES parent_items(id)
        );
      `);

      expect(() => {
        db.prepare('INSERT INTO child_items (id, parent_id) VALUES (1, 999)').run();
      }).toThrow();
    } finally {
      db.close();
    }
  });
});
