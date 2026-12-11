import bcrypt from 'bcryptjs';
import type { DatabaseSync } from 'node:sqlite';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { createDatabaseConnection, initializeDatabase } from '../../src/db/database.js';

describe('GET /api/travels/search', () => {
  let db: DatabaseSync;
  const jwtSecret = 'test-jwt-secret-at-least-32-characters-long';
  const fixedNow = () => new Date('2026-12-11T10:00:00.000Z');
  let userToken: string;

  beforeEach(async () => {
    db = createDatabaseConnection(':memory:');
    initializeDatabase(db);

    const app = createApp({ db, jwtSecret, now: fixedNow });

    await request(app).post('/api/auth/register').send({
      name: 'Traveler',
      email: 'user@example.com',
      password: 'UserPassword123',
    });
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'user@example.com',
      password: 'UserPassword123',
    });
    userToken = loginRes.body.token;

    const adminHash = await bcrypt.hash('AdminPassword123', 10);
    db.prepare(
      'INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    ).run('admin-1', 'Admin', 'admin@example.com', adminHash, 'ADMIN', '2026-12-11T00:00:00.000Z');

    const insert = db.prepare(`
      INSERT INTO travels (
        id, travel_code, name, category, origin, destination,
        departure_time, arrival_time, price_paise, total_seats, available_seats,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    // 1. Departed service (should be excluded from upcoming search)
    insert.run(
      't-past',
      'PAST-001',
      'Past Bus',
      'Bus',
      'Ahmedabad',
      'Mumbai',
      '2026-12-10T06:00:00.000Z',
      '2026-12-10T14:00:00.000Z',
      50000,
      40,
      10,
      '2026-12-01T00:00:00.000Z',
      '2026-12-01T00:00:00.000Z',
    );

    // 2. Upcoming Train Ahmedabad -> Mumbai
    insert.run(
      't-1',
      'TRN-101',
      'Gujarat Express',
      'Train',
      'Ahmedabad',
      'Mumbai',
      '2026-12-15T06:00:00.000Z',
      '2026-12-15T13:00:00.000Z',
      75000,
      120,
      45,
      '2026-12-11T00:00:00.000Z',
      '2026-12-11T00:00:00.000Z',
    );

    // 3. Upcoming Bus Ahmedabad -> Mumbai (sold out)
    insert.run(
      't-2',
      'BUS-202',
      'Western Sleeper',
      'Bus',
      'Ahmedabad',
      'Mumbai',
      '2026-12-14T22:00:00.000Z',
      '2026-12-15T07:00:00.000Z',
      90000,
      40,
      0,
      '2026-12-11T00:00:00.000Z',
      '2026-12-11T00:00:00.000Z',
    );

    // 4. Upcoming Flight Delhi -> Bengaluru
    insert.run(
      't-3',
      'FLT-303',
      'Deccan Air',
      'Flight',
      'Delhi',
      'Bengaluru',
      '2026-12-16T09:00:00.000Z',
      '2026-12-16T11:45:00.000Z',
      450000,
      180,
      60,
      '2026-12-11T00:00:00.000Z',
      '2026-12-11T00:00:00.000Z',
    );
  });

  afterEach(() => {
    db.close();
  });

  it('excludes departed services and orders results deterministically by departureTime', async () => {
    const app = createApp({ db, jwtSecret, now: fixedNow });

    const res = await request(app)
      .get('/api/travels/search')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.travels.map((t: { travelCode: string }) => t.travelCode)).toEqual([
      'BUS-202',
      'TRN-101',
      'FLT-303',
    ]);
  });

  it('supports case-insensitive text filters, category, price range, date range, and seat availability', async () => {
    const app = createApp({ db, jwtSecret, now: fixedNow });

    const byOriginAndAvailable = await request(app)
      .get('/api/travels/search?origin=ahmedabad&onlyAvailable=true')
      .set('Authorization', `Bearer ${userToken}`);
    expect(byOriginAndAvailable.status).toBe(200);
    expect(byOriginAndAvailable.body.travels).toHaveLength(1);
    expect(byOriginAndAvailable.body.travels[0].travelCode).toBe('TRN-101');

    const byCategoryAndPrice = await request(app)
      .get('/api/travels/search?category=Flight&minPricePaise=400000&maxPricePaise=500000')
      .set('Authorization', `Bearer ${userToken}`);
    expect(byCategoryAndPrice.status).toBe(200);
    expect(byCategoryAndPrice.body.travels).toHaveLength(1);
    expect(byCategoryAndPrice.body.travels[0].travelCode).toBe('FLT-303');

    const byNameAndCode = await request(app)
      .get('/api/travels/search?name=gujarat&travelCode=trn-101')
      .set('Authorization', `Bearer ${userToken}`);
    expect(byNameAndCode.status).toBe(200);
    expect(byNameAndCode.body.travels).toHaveLength(1);
  });

  it('returns empty array for valid search with no matches and 400 for invalid ranges', async () => {
    const app = createApp({ db, jwtSecret, now: fixedNow });

    const noMatch = await request(app)
      .get('/api/travels/search?destination=Goa')
      .set('Authorization', `Bearer ${userToken}`);
    expect(noMatch.status).toBe(200);
    expect(noMatch.body.travels).toEqual([]);

    const badPriceRange = await request(app)
      .get('/api/travels/search?minPricePaise=500000&maxPricePaise=100000')
      .set('Authorization', `Bearer ${userToken}`);
    expect(badPriceRange.status).toBe(400);

    const badDateRange = await request(app)
      .get('/api/travels/search?departureFrom=2026-12-20T00:00:00.000Z&departureTo=2026-12-15T00:00:00.000Z')
      .set('Authorization', `Bearer ${userToken}`);
    expect(badDateRange.status).toBe(400);
  });
});
