import jwt from 'jsonwebtoken';
import type { DatabaseSync } from 'node:sqlite';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { createDatabaseConnection, initializeDatabase } from '../../src/db/database.js';

describe('JWT Authentication Middleware (GET /api/auth/me)', () => {
  let db: DatabaseSync;
  const jwtSecret = 'test-jwt-secret-at-least-32-characters-long';
  let userId: string;
  let validToken: string;

  beforeEach(async () => {
    db = createDatabaseConnection(':memory:');
    initializeDatabase(db);

    const app = createApp({ db, jwtSecret, jwtExpiresIn: '1h' });
    const registerRes = await request(app).post('/api/auth/register').send({
      name: 'Himanshu Dave',
      email: 'himanshu@example.com',
      password: 'StrongPassword123',
    });
    userId = registerRes.body.user.id;

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'himanshu@example.com',
      password: 'StrongPassword123',
    });
    validToken = loginRes.body.token;
  });

  afterEach(() => {
    db.close();
  });

  it('allows access with a valid Bearer JWT and excludes passwordHash', async () => {
    const app = createApp({ db, jwtSecret });

    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${validToken}`);

    expect(response.status).toBe(200);
    expect(response.body.user).toEqual({
      id: userId,
      name: 'Himanshu Dave',
      email: 'himanshu@example.com',
      role: 'USER',
      createdAt: expect.any(String),
    });
    expect(response.body.user.passwordHash).toBeUndefined();
  });

  it('rejects requests with missing Authorization header', async () => {
    const app = createApp({ db, jwtSecret });

    const response = await request(app).get('/api/auth/me');

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rejects malformed or wrong-secret tokens', async () => {
    const app = createApp({ db, jwtSecret });

    const malformed = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer not-a-valid-jwt');
    expect(malformed.status).toBe(401);
    expect(malformed.body.error.code).toBe('UNAUTHORIZED');

    const wrongSecretToken = jwt.sign({ email: 'himanshu@example.com' }, 'different-secret-key-32-chars-min', {
      algorithm: 'HS256',
      expiresIn: '1h',
      subject: userId,
    });

    const wrongSecret = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${wrongSecretToken}`);
    expect(wrongSecret.status).toBe(401);
    expect(wrongSecret.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rejects expired tokens', async () => {
    const app = createApp({ db, jwtSecret });
    const expiredToken = jwt.sign({ email: 'himanshu@example.com' }, jwtSecret, {
      algorithm: 'HS256',
      expiresIn: -10,
      subject: userId,
    });

    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rejects modified/tampered tokens', async () => {
    const app = createApp({ db, jwtSecret });
    const parts = validToken.split('.');
    const tamperedPayload = Buffer.from(
      JSON.stringify({ sub: 'tampered-user-id', email: 'attacker@example.com' }),
    ).toString('base64url');
    const tamperedToken = `${parts[0]}.${tamperedPayload}.${parts[2]}`;

    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${tamperedToken}`);

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHORIZED');
  });
});
