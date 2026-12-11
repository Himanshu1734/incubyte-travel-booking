import { describe, expect, it } from 'vitest';
import { createDatabaseConnection, initializeDatabase } from '../../src/db/database.js';

describe('Booking Schema & Migration 004', () => {
  it('creates bookings table, indexes, and records 004_create_bookings_table', () => {
    const db = createDatabaseConnection(':memory:');
    try {
      initializeDatabase(db);
      initializeDatabase(db);

      const columns = db.prepare('PRAGMA table_info(bookings);').all() as Array<{ name: string }>;
      expect(columns.map((c) => c.name)).toEqual([
        'id',
        'booking_reference',
        'user_id',
        'travel_id',
        'seats',
        'unit_price_paise',
        'total_price_paise',
        'status',
        'booked_at',
        'cancelled_at',
      ]);

      const applied = db
        .prepare('SELECT name FROM schema_migrations WHERE id = ?')
        .get('004') as { name: string } | undefined;
      expect(applied?.name).toBe('004_create_bookings_table');

      const indexes = db.prepare('PRAGMA index_list(bookings);').all() as Array<{ name: string }>;
      const indexNames = indexes.map((i) => i.name);
      expect(indexNames).toContain('idx_bookings_user_id');
      expect(indexNames).toContain('idx_bookings_travel_id');
    } finally {
      db.close();
    }
  });

  it('enforces foreign keys, positive seats, and valid booking status at DB level', () => {
    const db = createDatabaseConnection(':memory:');
    try {
      initializeDatabase(db);

      db.prepare(
        'INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      ).run('u-1', 'User', 'u@example.com', 'hash', 'USER', '2026-12-11T00:00:00.000Z');

      db.prepare(
        `INSERT INTO travels (
          id, travel_code, name, category, origin, destination,
          departure_time, arrival_time, price_paise, total_seats, available_seats,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        't-1',
        'TRV-1',
        'Express',
        'Train',
        'Ahmedabad',
        'Mumbai',
        '2027-01-10T06:00:00.000Z',
        '2027-01-10T13:00:00.000Z',
        50000,
        100,
        100,
        '2026-12-11T00:00:00.000Z',
        '2026-12-11T00:00:00.000Z',
      );

      const insertBooking = db.prepare(
        `INSERT INTO bookings (
          id, booking_reference, user_id, travel_id, seats,
          unit_price_paise, total_price_paise, status, booked_at, cancelled_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      );

      // Foreign key violation
      expect(() =>
        insertBooking.run(
          'b-fk',
          'BK-FK',
          'missing-user',
          't-1',
          1,
          50000,
          50000,
          'CONFIRMED',
          '2026-12-11T00:00:00.000Z',
          null,
        ),
      ).toThrow(/FOREIGN KEY/i);

      // Invalid status
      expect(() =>
        insertBooking.run(
          'b-st',
          'BK-ST',
          'u-1',
          't-1',
          1,
          50000,
          50000,
          'PENDING',
          '2026-12-11T00:00:00.000Z',
          null,
        ),
      ).toThrow(/CHECK/i);

      // Non-positive seats
      expect(() =>
        insertBooking.run(
          'b-0',
          'BK-0',
          'u-1',
          't-1',
          0,
          50000,
          50000,
          'CONFIRMED',
          '2026-12-11T00:00:00.000Z',
          null,
        ),
      ).toThrow(/CHECK/i);
    } finally {
      db.close();
    }
  });
});
