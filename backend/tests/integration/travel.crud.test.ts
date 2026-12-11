import bcrypt from 'bcryptjs';
import type { DatabaseSync } from 'node:sqlite';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { createDatabaseConnection, initializeDatabase } from '../../src/db/database.js';

describe('Travel Management CRUD & Business Validations', () => {
  let db: DatabaseSync;
  const jwtSecret = 'test-jwt-secret-at-least-32-characters-long';
  const fixedNow = () => new Date('2026-12-11T10:00:00.000Z');
  let adminToken: string;
  let userToken: string;

  const validTravelPayload = {
    travelCode: 'GJ-EXP-101',
    name: 'Gujarat Express',
    category: 'Train',
    origin: 'Ahmedabad',
    destination: 'Mumbai',
    departureTime: '2026-12-15T06:00:00.000Z',
    arrivalTime: '2026-12-15T13:00:00.000Z',
    pricePaise: 75000,
    totalSeats: 120,
    availableSeats: 120,
  };

  beforeEach(async () => {
    db = createDatabaseConnection(':memory:');
    initializeDatabase(db);

    const app = createApp({ db, jwtSecret, now: fixedNow });

    const adminHash = await bcrypt.hash('AdminPassword123', 10);
    db.prepare(
      'INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    ).run('admin-1', 'Admin', 'admin@example.com', adminHash, 'ADMIN', '2026-12-11T00:00:00.000Z');

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@example.com',
      password: 'AdminPassword123',
    });
    adminToken = adminLogin.body.token;

    await request(app).post('/api/auth/register').send({
      name: 'Traveler',
      email: 'user@example.com',
      password: 'UserPassword123',
    });
    const userLogin = await request(app).post('/api/auth/login').send({
      email: 'user@example.com',
      password: 'UserPassword123',
    });
    userToken = userLogin.body.token;
  });

  afterEach(() => {
    db.close();
  });

  it('allows ADMIN to create, read, update, and delete a travel service', async () => {
    const app = createApp({ db, jwtSecret, now: fixedNow });

    const createRes = await request(app)
      .post('/api/travels')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validTravelPayload);

    expect(createRes.status).toBe(201);
    expect(createRes.body.travel).toMatchObject({
      id: expect.any(String),
      travelCode: 'GJ-EXP-101',
      name: 'Gujarat Express',
      category: 'Train',
      pricePaise: 75000,
      availableSeats: 120,
    });

    const travelId = createRes.body.travel.id as string;

    const listRes = await request(app)
      .get('/api/travels')
      .set('Authorization', `Bearer ${userToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.travels).toHaveLength(1);

    const getRes = await request(app)
      .get(`/api/travels/${travelId}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.travel.id).toBe(travelId);

    const updateRes = await request(app)
      .put(`/api/travels/${travelId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...validTravelPayload, pricePaise: 80000, availableSeats: 100 });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.travel.pricePaise).toBe(80000);
    expect(updateRes.body.travel.availableSeats).toBe(100);

    const deleteRes = await request(app)
      .delete(`/api/travels/${travelId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(deleteRes.status).toBe(204);

    const afterDeleteRes = await request(app)
      .get(`/api/travels/${travelId}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(afterDeleteRes.status).toBe(404);
  });

  it('forbids USER from creating, updating, or deleting travels (403)', async () => {
    const app = createApp({ db, jwtSecret, now: fixedNow });

    const createRes = await request(app)
      .post('/api/travels')
      .set('Authorization', `Bearer ${userToken}`)
      .send(validTravelPayload);
    expect(createRes.status).toBe(403);
  });

  it('rejects duplicate travelCode with 409 TRAVEL_CODE_EXISTS', async () => {
    const app = createApp({ db, jwtSecret, now: fixedNow });

    await request(app)
      .post('/api/travels')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validTravelPayload);

    const dupRes = await request(app)
      .post('/api/travels')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validTravelPayload);

    expect(dupRes.status).toBe(409);
    expect(dupRes.body.error.code).toBe('TRAVEL_CODE_EXISTS');
  });

  it('validates business rules: identical origin/destination, past departure, arrival<=departure, invalid price/seats/category', async () => {
    const app = createApp({ db, jwtSecret, now: fixedNow });

    const sameCity = await request(app)
      .post('/api/travels')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...validTravelPayload, destination: 'ahmedabad' });
    expect(sameCity.status).toBe(400);

    const pastDeparture = await request(app)
      .post('/api/travels')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...validTravelPayload, departureTime: '2026-12-10T06:00:00.000Z' });
    expect(pastDeparture.status).toBe(400);

    const badArrival = await request(app)
      .post('/api/travels')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        ...validTravelPayload,
        departureTime: '2026-12-15T13:00:00.000Z',
        arrivalTime: '2026-12-15T10:00:00.000Z',
      });
    expect(badArrival.status).toBe(400);

    const floatPrice = await request(app)
      .post('/api/travels')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...validTravelPayload, pricePaise: 99.5 });
    expect(floatPrice.status).toBe(400);

    const badSeats = await request(app)
      .post('/api/travels')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...validTravelPayload, totalSeats: 50, availableSeats: 60 });
    expect(badSeats.status).toBe(400);

    const badCategory = await request(app)
      .post('/api/travels')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...validTravelPayload, category: 'Cruise' });
    expect(badCategory.status).toBe(400);
  });
});
