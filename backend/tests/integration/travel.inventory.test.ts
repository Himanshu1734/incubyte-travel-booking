import bcrypt from 'bcryptjs';
import type { DatabaseSync } from 'node:sqlite';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { createDatabaseConnection, initializeDatabase } from '../../src/db/database.js';

describe('Admin Seat Management & Travel Update/Delete Safeguards', () => {
  let db: DatabaseSync;
  const jwtSecret = 'test-jwt-secret-at-least-32-characters-long';
  const fixedNow = () => new Date('2026-12-11T10:00:00.000Z');
  let adminToken: string;
  let userToken: string;
  const travelId = 'travel-1';
  const pastTravelId = 'travel-past';

  beforeEach(async () => {
    db = createDatabaseConnection(':memory:');
    initializeDatabase(db);
    const app = createApp({ db, jwtSecret, now: fixedNow });

    const adminHash = await bcrypt.hash('AdminPass123!', 10);
    db.prepare(
      'INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    ).run('admin-1', 'Admin', 'admin@example.com', adminHash, 'ADMIN', '2026-12-11T00:00:00.000Z');
    adminToken = (
      await request(app).post('/api/auth/login').send({
        email: 'admin@example.com',
        password: 'AdminPass123!',
      })
    ).body.token;

    await request(app).post('/api/auth/register').send({
      name: 'User',
      email: 'user@example.com',
      password: 'Password123!',
    });
    userToken = (
      await request(app).post('/api/auth/login').send({
        email: 'user@example.com',
        password: 'Password123!',
      })
    ).body.token;

    const insert = db.prepare(`
      INSERT INTO travels (
        id, travel_code, name, category, origin, destination,
        departure_time, arrival_time, price_paise, total_seats, available_seats,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insert.run(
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
      10,
      '2026-12-11T00:00:00.000Z',
      '2026-12-11T00:00:00.000Z',
    );

    insert.run(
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
      10,
      '2026-12-01T00:00:00.000Z',
      '2026-12-01T00:00:00.000Z',
    );
  });

  afterEach(() => {
    db.close();
  });

  it('allows ADMIN to add seats atomically and rejects USER/unauthenticated/invalid/departed/missing', async () => {
    const app = createApp({ db, jwtSecret, now: fixedNow });

    const unauth = await request(app).post(`/api/travels/${travelId}/add-seats`).send({ seats: 5 });
    expect(unauth.status).toBe(401);

    const forbidden = await request(app)
      .post(`/api/travels/${travelId}/add-seats`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ seats: 5 });
    expect(forbidden.status).toBe(403);

    const invalid = await request(app)
      .post(`/api/travels/${travelId}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 0 });
    expect(invalid.status).toBe(400);

    const missing = await request(app)
      .post('/api/travels/missing/add-seats')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 5 });
    expect(missing.status).toBe(404);

    const departed = await request(app)
      .post(`/api/travels/${pastTravelId}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 5 });
    expect(departed.status).toBe(409);

    const ok = await request(app)
      .post(`/api/travels/${travelId}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 20 });
    expect(ok.status).toBe(200);
    expect(ok.body.travel.totalSeats).toBe(30);
    expect(ok.body.travel.availableSeats).toBe(30);
  });

  it('prevents deleting or corrupting capacity/availableSeats on travels with existing bookings', async () => {
    const app = createApp({ db, jwtSecret, now: fixedNow });

    await request(app)
      .post(`/api/travels/${travelId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ seats: 4 });

    // Deleting travel with bookings -> 409
    const delRes = await request(app)
      .delete(`/api/travels/${travelId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delRes.status).toBe(409);
    expect(delRes.body.error.code).toBe('TRAVEL_HAS_BOOKINGS');

    // Updating totalSeats below confirmed seats (4) -> 409
    const badCap = await request(app)
      .put(`/api/travels/${travelId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        travelCode: 'GJ-101',
        name: 'Gujarat Express',
        category: 'Train',
        origin: 'Ahmedabad',
        destination: 'Mumbai',
        departureTime: '2026-12-15T06:00:00.000Z',
        arrivalTime: '2026-12-15T13:00:00.000Z',
        pricePaise: 75000,
        totalSeats: 3,
        availableSeats: 3,
      });
    expect(badCap.status).toBe(409);

    // Updating availableSeats inconsistently with confirmed seats (10 - 4 = 6, not 9) -> 409
    const badAvail = await request(app)
      .put(`/api/travels/${travelId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        travelCode: 'GJ-101',
        name: 'Gujarat Express',
        category: 'Train',
        origin: 'Ahmedabad',
        destination: 'Mumbai',
        departureTime: '2026-12-15T06:00:00.000Z',
        arrivalTime: '2026-12-15T13:00:00.000Z',
        pricePaise: 75000,
        totalSeats: 10,
        availableSeats: 9,
      });
    expect(badAvail.status).toBe(409);
  });
});
