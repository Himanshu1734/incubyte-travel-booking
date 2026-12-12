import type { DatabaseSync } from 'node:sqlite';

export interface Migration {
  id: string;
  name: string;
  up: string;
}

export const MIGRATIONS: readonly Migration[] = [
  {
    id: '001',
    name: '001_create_users_table',
    up: `
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `,
  },
  {
    id: '002',
    name: '002_add_user_role',
    up: `
      ALTER TABLE users
      ADD COLUMN role TEXT NOT NULL DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN'));
    `,
  },
  {
    id: '003',
    name: '003_create_travels_table',
    up: `
      CREATE TABLE IF NOT EXISTS travels (
        id TEXT PRIMARY KEY,
        travel_code TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        category TEXT NOT NULL CHECK (category IN ('Bus', 'Train', 'Flight')),
        origin TEXT NOT NULL,
        destination TEXT NOT NULL,
        departure_time TEXT NOT NULL,
        arrival_time TEXT NOT NULL,
        price_paise INTEGER NOT NULL CHECK (price_paise > 0),
        total_seats INTEGER NOT NULL CHECK (total_seats > 0),
        available_seats INTEGER NOT NULL CHECK (available_seats >= 0 AND available_seats <= total_seats),
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        CHECK (origin <> destination),
        CHECK (departure_time < arrival_time)
      );
    `,
  },
  {
    id: '004',
    name: '004_create_bookings_table',
    up: `
      CREATE TABLE IF NOT EXISTS bookings (
        id TEXT PRIMARY KEY,
        booking_reference TEXT NOT NULL UNIQUE,
        user_id TEXT NOT NULL REFERENCES users(id),
        travel_id TEXT NOT NULL REFERENCES travels(id),
        seats INTEGER NOT NULL CHECK (seats > 0),
        unit_price_paise INTEGER NOT NULL CHECK (unit_price_paise > 0),
        total_price_paise INTEGER NOT NULL CHECK (total_price_paise > 0),
        status TEXT NOT NULL CHECK (status IN ('CONFIRMED', 'CANCELLED')),
        booked_at TEXT NOT NULL,
        cancelled_at TEXT
      );
      CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON bookings(user_id);
      CREATE INDEX IF NOT EXISTS idx_bookings_travel_id ON bookings(travel_id);
    `,
  },
  {
    id: '005',
    name: '005_create_booking_seats_table',
    up: `
      CREATE TABLE IF NOT EXISTS booking_seats (
        id TEXT PRIMARY KEY,
        booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
        travel_id TEXT NOT NULL REFERENCES travels(id) ON DELETE CASCADE,
        seat_number TEXT NOT NULL,
        status TEXT NOT NULL CHECK (status IN ('BOOKED', 'CANCELLED')) DEFAULT 'BOOKED',
        created_at TEXT NOT NULL
      );
      CREATE UNIQUE INDEX IF NOT EXISTS idx_booking_seats_active
        ON booking_seats(travel_id, seat_number)
        WHERE status = 'BOOKED';
      CREATE INDEX IF NOT EXISTS idx_booking_seats_booking_id
        ON booking_seats(booking_id);
    `,
  },
];

export function runMigrations(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL
    );
  `);

  const findMigration = db.prepare('SELECT id FROM schema_migrations WHERE id = ?');
  const recordMigration = db.prepare(
    'INSERT INTO schema_migrations (id, name, applied_at) VALUES (?, ?, ?)',
  );

  for (const migration of MIGRATIONS) {
    const existing = findMigration.get(migration.id) as { id: string } | undefined;
    if (existing) {
      continue;
    }

    db.exec('BEGIN;');
    try {
      db.exec(migration.up);
      recordMigration.run(migration.id, migration.name, new Date().toISOString());
      db.exec('COMMIT;');
    } catch (error) {
      db.exec('ROLLBACK;');
      throw error;
    }
  }
}
