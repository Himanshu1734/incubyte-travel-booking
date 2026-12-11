import bcrypt from 'bcryptjs';
import type { DatabaseSync } from 'node:sqlite';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { createDatabaseConnection, initializeDatabase } from '../../src/db/database.js';

describe('POST /api/travels/:id/book', () => {
  let db: DatabaseSync;
  const jwtSecret = 'test-jwt-secret-at-least-32-characters-long';
  const fixedNow = () => new Date('2026-12-11T10:00:00.000Z');
  let user1Token: string;
  let user2Token: string;
  let travelId: string;
  let pastTravelId: string;

  beforeEach(async () => {
    db = createDatabaseConnection(':memory:');
    initializeDatabase(db);
    const app = createApp({ db, jwtSecret, now: fixedNow });

    await request(app).post('/api/auth/register').send({
      name: 'User One',
      email: 'u1@example.com',
      password: 'Password123!',
    });
    const login1 = await request(app).post('/api/auth/login').send({
      email: 'u1@example.com',
      password: 'Password123!',
    });
    user1Token = login1.body.token;

    await request(app).post('/api/auth/register').send({
      name: 'User Two',
      email: 'u2@example.com',
      password: 'Password123!',
    });
    const login2 = await request(app).post('/api/auth/login').send({
      email: 'u2@example.com',
      password: 'Password123!',
    });
    user2Token = login2.body.token;

    const adminHash = await bcrypt.hash('AdminPass123!', 10);
    db.prepare(
      'INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    ).run('admin-1', 'Admin', 'admin@example.com', adminHash, 'ADMIN', '2026-12-11T00:00:00.000Z');

    travelId = 'travel-upcoming-1';
    pastTravelId = 'travel-past-1';

    const insertTravel = db.prepare(`
      INSERT INTO travels (
        id, travel_code, name, category, origin, destination,
        departure_time, arrival_time, price_paise, total_seats, available_seats,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertTravel.run(
      travelId,
      'GJ-101',
      'Gujarat Express',
      'Train',
      'Ahmedabad',
      'Mumbai',
      '2026-12-15T06:00:00.000Z',
      '2026-12-15T13:00:00.000Z',
      75000,
      10,
      2,
      '2026-12-11T00:00:00.000Z',
      '2026-12-11T00:00:00.000Z',
    );

    insertTravel.run(
      pastTravelId,
      'PAST-1',
      'Departed Bus',
      'Bus',
      'Pune',
      'Mumbai',
      '2026-12-10T06:00:00.000Z',
      '2026-12-10T10:00:00.000Z',
      50000,
      10,
      5,
      '2026-12-01T00:00:00.000Z',
      '2026-12-01T00:00:00.000Z',
    );
  });

  afterEach(() => {
    db.close();
  });

  it('creates a CONFIRMED booking, computes totalPricePaise from DB price, and decrements availableSeats', async () => {
    const app = createApp({ db, jwtSecret, now: fixedNow });

    const res = await request(app)
      .post(`/api/travels/${travelId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ seats: 2, pricePaise: 1, userId: 'spoofed-id' });

    expect(res.status).toBe(201);
    expect(res.body.booking).toMatchObject({
      id: expect.any(String),
      bookingReference: expect.stringMatching(/^BK-/),
      seats: 2,
      unitPricePaise: 75000,
      totalPricePaise: 150000,
      status: 'CONFIRMED',
      bookedAt: '2026-12-11T10:00:00.000Z',
      travel: {
        id: travelId,
        travelCode: 'GJ-101',
        name: 'Gujarat Express',
      },
    });

    const row = db
      .prepare('SELECT available_seats FROM travels WHERE id = ?')
      .get(travelId) as { available_seats: number };
    expect(row.available_seats).toBe(0);
  });

  it('rejects invalid seat quantities, nonexistent travel, departed travel, and insufficient seats without modifying inventory', async () => {
    const app = createApp({ db, jwtSecret, now: fixedNow });

    const badSeats = await request(app)
      .post(`/api/travels/${travelId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ seats: 0 });
    expect(badSeats.status).toBe(400);

    const floatSeats = await request(app)
      .post(`/api/travels/${travelId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ seats: 1.5 });
    expect(floatSeats.status).toBe(400);

    const missingTravel = await request(app)
      .post('/api/travels/nonexistent/book')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ seats: 1 });
    expect(missingTravel.status).toBe(404);

    const departed = await request(app)
      .post(`/api/travels/${pastTravelId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ seats: 1 });
    expect(departed.status).toBe(409);

    const tooMany = await request(app)
      .post(`/api/travels/${travelId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ seats: 3 });
    expect(tooMany.status).toBe(409);

    const row = db
      .prepare('SELECT available_seats FROM travels WHERE id = ?')
      .get(travelId) as { available_seats: number };
    expect(row.available_seats).toBe(2);
  });

  it('prevents overselling when two users compete for the last available seat', async () => {
    const app = createApp({ db, jwtSecret, now: fixedNow });

    const [res1, res2] = await Promise.all([
      request(app)
        .post(`/api/travels/${travelId}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ seats: 2 }),
      request(app)
        .post(`/api/travels/${travelId}/book`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({ seats: 2 }),
    ]);

    const statuses = [res1.status, res2.status].sort();
    expect(statuses).toEqual([201, 409]);

    const row = db
      .prepare('SELECT available_seats FROM travels WHERE id = ?')
      .get(travelId) as { available_seats: number };
    expect(row.available_seats).toBe(0);
  });
});
