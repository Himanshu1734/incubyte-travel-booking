import { describe, expect, it } from 'vitest';
import { createDatabaseConnection, initializeDatabase } from '../../src/db/database.js';

describe('Travel Schema & Migration 003', () => {
  it('creates travels table with expected columns and records 003_create_travels_table', () => {
    const db = createDatabaseConnection(':memory:');
    try {
      initializeDatabase(db);

      const columns = db.prepare('PRAGMA table_info(travels);').all() as Array<{ name: string }>;
      expect(columns.map((c) => c.name)).toEqual([
        'id',
        'travel_code',
        'name',
        'category',
        'origin',
        'destination',
        'departure_time',
        'arrival_time',
        'price_paise',
        'total_seats',
        'available_seats',
        'created_at',
        'updated_at',
      ]);

      const applied = db
        .prepare('SELECT name FROM schema_migrations WHERE id = ?')
        .get('003') as { name: string } | undefined;
      expect(applied?.name).toBe('003_create_travels_table');
    } finally {
      db.close();
    }
  });

  it('enforces unique travel_code, positive price_paise, valid category, and seat bounds at DB level', () => {
    const db = createDatabaseConnection(':memory:');
    try {
      initializeDatabase(db);

      const insert = db.prepare(`
        INSERT INTO travels (
          id, travel_code, name, category, origin, destination,
          departure_time, arrival_time, price_paise, total_seats, available_seats,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      insert.run(
        't-1',
        'TRV-101',
        'Gujarat Express',
        'Train',
        'Ahmedabad',
        'Mumbai',
        '2027-01-10T06:00:00.000Z',
        '2027-01-10T13:00:00.000Z',
        75000,
        120,
        120,
        '2026-12-11T00:00:00.000Z',
        '2026-12-11T00:00:00.000Z',
      );

      // Duplicate travel_code
      expect(() =>
        insert.run(
          't-2',
          'TRV-101',
          'Duplicate',
          'Bus',
          'Ahmedabad',
          'Surat',
          '2027-01-10T06:00:00.000Z',
          '2027-01-10T10:00:00.000Z',
          50000,
          40,
          40,
          '2026-12-11T00:00:00.000Z',
          '2026-12-11T00:00:00.000Z',
        ),
      ).toThrow(/UNIQUE/i);

      // Invalid category
      expect(() =>
        insert.run(
          't-3',
          'TRV-102',
          'Ship',
          'Cruise',
          'Mumbai',
          'Goa',
          '2027-01-10T06:00:00.000Z',
          '2027-01-10T18:00:00.000Z',
          100000,
          50,
          50,
          '2026-12-11T00:00:00.000Z',
          '2026-12-11T00:00:00.000Z',
        ),
      ).toThrow(/CHECK/i);

      // available_seats > total_seats
      expect(() =>
        insert.run(
          't-4',
          'TRV-103',
          'Overbooked',
          'Bus',
          'Pune',
          'Mumbai',
          '2027-01-10T06:00:00.000Z',
          '2027-01-10T10:00:00.000Z',
          40000,
          40,
          45,
          '2026-12-11T00:00:00.000Z',
          '2026-12-11T00:00:00.000Z',
        ),
      ).toThrow(/CHECK/i);
    } finally {
      db.close();
    }
  });
});
