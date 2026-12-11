import jwt from 'jsonwebtoken';
import type { DatabaseSync } from 'node:sqlite';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { createDatabaseConnection, initializeDatabase } from '../../src/db/database.js';

describe('POST /api/auth/login', () => {
  let db: DatabaseSync;
  const jwtSecret = 'test-jwt-secret-at-least-32-characters-long';

  beforeEach(async () => {
    db = createDatabaseConnection(':memory:');
    initializeDatabase(db);

    const app = createApp({ db, jwtSecret });
    await request(app).post('/api/auth/register').send({
      name: 'Himanshu Dave',
      email: 'himanshu@example.com',
      password: 'StrongPassword123',
    });
  });

  afterEach(() => {
    db.close();
  });

  it('logs in with valid credentials, returns a signed JWT with expiration, and excludes passwordHash', async () => {
    const app = createApp({ db, jwtSecret, jwtExpiresIn: '1h' });

    const response = await request(app).post('/api/auth/login').send({
      email: '  HIMANSHU@Example.com ',
      password: 'StrongPassword123',
    });

    expect(response.status).toBe(200);
    expect(typeof response.body.token).toBe('string');
    expect(response.body.user).toEqual({
      id: expect.any(String),
      name: 'Himanshu Dave',
      email: 'himanshu@example.com',
      role: 'USER',
      createdAt: expect.any(String),
    });
    expect(response.body.user.password).toBeUndefined();
    expect(response.body.user.passwordHash).toBeUndefined();
    expect(response.body.user.password_hash).toBeUndefined();

    const decoded = jwt.verify(response.body.token, jwtSecret, {
      algorithms: ['HS256'],
    }) as jwt.JwtPayload;

    expect(decoded.sub).toBe(response.body.user.id);
    expect(decoded.email).toBe('himanshu@example.com');
    expect(typeof decoded.exp).toBe('number');
  });

  it('returns generic 401 INVALID_CREDENTIALS for incorrect password', async () => {
    const app = createApp({ db, jwtSecret });

    const response = await request(app).post('/api/auth/login').send({
      email: 'himanshu@example.com',
      password: 'WrongPassword123',
    });

    expect(response.status).toBe(401);
    expect(response.body.error).toEqual({
      code: 'INVALID_CREDENTIALS',
      message: 'Invalid email or password.',
    });
  });

  it('returns identical generic 401 INVALID_CREDENTIALS for unregistered email', async () => {
    const app = createApp({ db, jwtSecret });

    const response = await request(app).post('/api/auth/login').send({
      email: 'unknown@example.com',
      password: 'StrongPassword123',
    });

    expect(response.status).toBe(401);
    expect(response.body.error).toEqual({
      code: 'INVALID_CREDENTIALS',
      message: 'Invalid email or password.',
    });
  });

  it('rejects missing credentials with 400 VALIDATION_ERROR', async () => {
    const app = createApp({ db, jwtSecret });

    const response = await request(app).post('/api/auth/login').send({
      email: 'himanshu@example.com',
    });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects invalid email format with 400 VALIDATION_ERROR', async () => {
    const app = createApp({ db, jwtSecret });

    const response = await request(app).post('/api/auth/login').send({
      email: 'invalid-email',
      password: 'StrongPassword123',
    });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });
});
