import bcrypt from 'bcryptjs';
import type { DatabaseSync } from 'node:sqlite';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { createDatabaseConnection, initializeDatabase } from '../../src/db/database.js';

const TEST_JWT_SECRET = 'test-jwt-secret-that-is-at-least-32-chars';

describe('Interactive Seat Selection & Assignment API', () => {
  const openDbs: DatabaseSync[] = [];

  afterEach(() => {
    while (openDbs.length > 0) {
      openDbs.pop()?.close();
    }
  });

  async function setupContext() {
    const db = createDatabaseConnection(':memory:');
    openDbs.push(db);
    initializeDatabase(db);

    const now = () => new Date('2026-12-12T10:00:00.000Z');
    const adminHash = bcrypt.hashSync('AdminPassword123', 10);
    db.prepare(
      'INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    ).run('admin-seats-1', 'Admin User', 'admin.seats@example.com', adminHash, 'ADMIN', now().toISOString());

    const app = createApp(db, {
      jwtSecret: TEST_JWT_SECRET,
      jwtExpiresIn: '1h',
      clock: now,
    });

    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin.seats@example.com', password: 'AdminPassword123' });
    const adminToken = adminLogin.body.token as string;

    await request(app).post('/api/auth/register').send({
      name: 'User One',
      email: 'user1.seats@example.com',
      password: 'UserPassword123',
    });
    const user1Login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user1.seats@example.com', password: 'UserPassword123' });
    const user1Token = user1Login.body.token as string;

    await request(app).post('/api/auth/register').send({
      name: 'User Two',
      email: 'user2.seats@example.com',
      password: 'UserPassword123',
    });
    const user2Login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user2.seats@example.com', password: 'UserPassword123' });
    const user2Token = user2Login.body.token as string;

    const travelRes = await request(app)
      .post('/api/travels')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        travelCode: 'SEAT-BUS-001',
        name: 'Seat Map Express',
        category: 'Bus',
        origin: 'Ahmedabad',
        destination: 'Mumbai',
        departureTime: '2026-12-20T10:00:00.000Z',
        arrivalTime: '2026-12-20T18:00:00.000Z',
        pricePaise: 95000,
        totalSeats: 16,
      });

    return {
      app,
      adminToken,
      user1Token,
      user2Token,
      travelId: travelRes.body.id as string,
    };
  }

  it('returns seat availability, books specific seats, prevents duplicates, and restores seats on cancel', async () => {
    const { app, user1Token, user2Token, travelId } = await setupContext();

    const initialSeats = await request(app)
      .get(`/api/travels/${travelId}/seats`)
      .set('Authorization', `Bearer ${user1Token}`);
    expect(initialSeats.status).toBe(200);
    expect(initialSeats.body).toEqual({
      travelId,
      category: 'Bus',
      totalSeats: 16,
      availableSeats: 16,
      bookedSeats: [],
    });

    const bookRes = await request(app)
      .post(`/api/travels/${travelId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ seats: 2, seatNumbers: ['1A', '1B'] });
    expect(bookRes.status).toBe(201);
    expect(bookRes.body.seatNumbers).toEqual(['1A', '1B']);
    expect(bookRes.body.totalPricePaise).toBe(190000);

    const afterBookSeats = await request(app)
      .get(`/api/travels/${travelId}/seats`)
      .set('Authorization', `Bearer ${user1Token}`);
    expect(afterBookSeats.body.availableSeats).toBe(14);
    expect(afterBookSeats.body.bookedSeats).toEqual(['1A', '1B']);

    // Duplicate seat booking by another user must be rejected with 409
    const dupRes = await request(app)
      .post(`/api/travels/${travelId}/book`)
      .set('Authorization', `Bearer ${user2Token}`)
      .send({ seats: 1, seatNumbers: ['1B'] });
    expect(dupRes.status).toBe(409);

    // Cancel booking restores seats and frees 1A and 1B
    const cancelRes = await request(app)
      .post(`/api/bookings/${bookRes.body.id}/cancel`)
      .set('Authorization', `Bearer ${user1Token}`);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.status).toBe('CANCELLED');

    const afterCancelSeats = await request(app)
      .get(`/api/travels/${travelId}/seats`)
      .set('Authorization', `Bearer ${user2Token}`);
    expect(afterCancelSeats.body.availableSeats).toBe(16);
    expect(afterCancelSeats.body.bookedSeats).toEqual([]);

    // Another user can now book 1A
    const rebookRes = await request(app)
      .post(`/api/travels/${travelId}/book`)
      .set('Authorization', `Bearer ${user2Token}`)
      .send({ seats: 1, seatNumbers: ['1A'] });
    expect(rebookRes.status).toBe(201);
    expect(rebookRes.body.seatNumbers).toEqual(['1A']);
  });

  it('rejects mismatched seatNumbers count with 400', async () => {
    const { app, user1Token, travelId } = await setupContext();

    const res = await request(app)
      .post(`/api/travels/${travelId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ seats: 2, seatNumbers: ['1A'] });
    expect(res.status).toBe(400);
  });
});
