import { describe, expect, it } from 'vitest';
import { createDatabaseConnection, initializeDatabase } from '../../src/db/database.js';
import { MIGRATIONS } from '../../src/db/migrations.js';

describe('User Schema & Reproducible Migrations', () => {
  it('creates users and schema_migrations tables idempotently', () => {
    const db = createDatabaseConnection(':memory:');
    try {
      initializeDatabase(db);
      initializeDatabase(db);

      const columns = db.prepare('PRAGMA table_info(users);').all() as Array<{ name: string }>;
      const columnNames = columns.map((c) => c.name);

      expect(columnNames).toEqual(['id', 'name', 'email', 'password_hash', 'created_at', 'role']);

      const applied = db
        .prepare('SELECT id, name FROM schema_migrations ORDER BY id ASC')
        .all() as Array<{ id: string; name: string }>;

      expect(applied).toHaveLength(MIGRATIONS.length);
      expect(applied.some((m) => m.name === '001_create_users_table')).toBe(true);
    } finally {
      db.close();
    }
  });

  it('enforces email uniqueness at the database level', () => {
    const db = createDatabaseConnection(':memory:');
    try {
      initializeDatabase(db);

      const insert = db.prepare(
        'INSERT INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)',
      );
      insert.run('user-1', 'Himanshu Dave', 'himanshu@example.com', 'hash1', '2026-12-11T00:00:00.000Z');

      expect(() => {
        insert.run('user-2', 'Another User', 'himanshu@example.com', 'hash2', '2026-12-11T00:00:01.000Z');
      }).toThrow(/UNIQUE/i);
    } finally {
      db.close();
    }
  });
});
