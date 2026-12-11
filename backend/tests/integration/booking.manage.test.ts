import type { DatabaseSync } from 'node:sqlite';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { createDatabaseConnection, initializeDatabase } from '../../src/db/database.js';

describe('GET /api/bookings/me & POST /api/bookings/:id/cancel', () => {
  let db: DatabaseSync;
  const jwtSecret = 'test-jwt-secret-at-least-32-characters-long';
  let currentNow = new Date('2026-12-11T10:00:00.000Z');
  const injectableNow = () => currentNow;
  let user1Token: string;
  let user2Token: string;
  const travelId = 'travel-1';

  beforeEach(async () => {
    currentNow = new Date('2026-12-11T10:00:00.000Z');
    db = createDatabaseConnection(':memory:');
    initializeDatabase(db);
    const app = createApp({ db, jwtSecret, now: injectableNow });

    await request(app).post('/api/auth/register').send({
      name: 'User One',
      email: 'u1@example.com',
      password: 'Password123!',
    });
    user1Token = (
      await request(app).post('/api/auth/login').send({
        email: 'u1@example.com',
        password: 'Password123!',
      })
    ).body.token;

    await request(app).post('/api/auth/register').send({
      name: 'User Two',
      email: 'u2@example.com',
      password: 'Password123!',
    });
    user2Token = (
      await request(app).post('/api/auth/login').send({
        email: 'u2@example.com',
        password: 'Password123!',
      })
    ).body.token;

    db.prepare(
      `INSERT INTO travels (
        id, travel_code, name, category, origin, destination,
        departure_time, arrival_time, price_paise, total_seats, available_seats,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      travelId,
      'GJ-101',
      'Gujarat Express',
      'Train',
      'Ahmedabad',
      'Mumbai',
      '2026-12-15T06:00:00.000Z',
      '2026-12-15T13:00:00.000Z',
      75000,
      20,
      20,
      '2026-12-11T00:00:00.000Z',
      '2026-12-11T00:00:00.000Z',
    );
  });

  afterEach(() => {
    db.close();
  });

  it('returns empty array when user has no bookings and rejects unauthenticated requests', async () => {
    const app = createApp({ db, jwtSecret, now: injectableNow });

    const unauth = await request(app).get('/api/bookings/me');
    expect(unauth.status).toBe(401);

    const empty = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${user1Token}`);
    expect(empty.status).toBe(200);
    expect(empty.body.bookings).toEqual([]);
  });

  it('retrieves only the logged-in user bookings newest first and preserves historical price', async () => {
    const app = createApp({ db, jwtSecret, now: injectableNow });

    await request(app)
      .post(`/api/travels/${travelId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ seats: 2 });

    currentNow = new Date('2026-12-11T11:00:00.000Z');
    db.prepare('UPDATE travels SET price_paise = 99000 WHERE id = ?').run(travelId);

    await request(app)
      .post(`/api/travels/${travelId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ seats: 1 });

    await request(app)
      .post(`/api/travels/${travelId}/book`)
      .set('Authorization', `Bearer ${user2Token}`)
      .send({ seats: 3 });

    const res1 = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${user1Token}`);

    expect(res1.status).toBe(200);
    expect(res1.body.bookings).toHaveLength(2);
    expect(res1.body.bookings[0].unitPricePaise).toBe(99000);
    expect(res1.body.bookings[1].unitPricePaise).toBe(75000);
    expect(res1.body.bookings[1].totalPricePaise).toBe(150000);
  });

  it('cancels a booking, restores seats, rejects double/concurrent/unauthorized/post-departure cancellations', async () => {
    const app = createApp({ db, jwtSecret, now: injectableNow });

    const bookRes = await request(app)
      .post(`/api/travels/${travelId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ seats: 4 });
    const bookingId = bookRes.body.booking.id as string;

    // Unauthorized user -> 403
    const otherUserCancel = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${user2Token}`);
    expect(otherUserCancel.status).toBe(403);

    // Nonexistent booking -> 404
    const missingCancel = await request(app)
      .post('/api/bookings/missing-id/cancel')
      .set('Authorization', `Bearer ${user1Token}`);
    expect(missingCancel.status).toBe(404);

    // Concurrent cancellation -> 1 succeeds (200), 1 fails (409)
    const [c1, c2] = await Promise.all([
      request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${user1Token}`),
      request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${user1Token}`),
    ]);
    expect([c1.status, c2.status].sort()).toEqual([200, 409]);

    const row = db
      .prepare('SELECT available_seats FROM travels WHERE id = ?')
      .get(travelId) as { available_seats: number };
    expect(row.available_seats).toBe(20);

    // Post-departure cancellation -> 409
    const book2 = await request(app)
      .post(`/api/travels/${travelId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ seats: 1 });
    currentNow = new Date('2026-12-16T00:00:00.000Z');
    const lateCancel = await request(app)
      .post(`/api/bookings/${book2.body.booking.id}/cancel`)
      .set('Authorization', `Bearer ${user1Token}`);
    expect(lateCancel.status).toBe(409);
  });
});
