import type { DatabaseSync } from 'node:sqlite';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { createDatabaseConnection, initializeDatabase } from '../../src/db/database.js';

describe('Authentication Rate Limiting', () => {
  let db: DatabaseSync;
  const jwtSecret = 'test-jwt-secret-at-least-32-characters-long';

  beforeEach(() => {
    db = createDatabaseConnection(':memory:');
    initializeDatabase(db);
  });

  afterEach(() => {
    db.close();
  });

  it('allows requests below limit and returns 429 RATE_LIMIT_EXCEEDED when exceeded', async () => {
    const app = createApp({
      db,
      jwtSecret,
      authRateLimitMax: 2,
      authRateLimitWindowMs: 60_000,
    });

    const r1 = await request(app).post('/api/auth/login').send({
      email: 'a@example.com',
      password: 'Password123!',
    });
    expect(r1.status).toBe(401);

    const r2 = await request(app).post('/api/auth/login').send({
      email: 'a@example.com',
      password: 'Password123!',
    });
    expect(r2.status).toBe(401);

    const r3 = await request(app).post('/api/auth/login').send({
      email: 'a@example.com',
      password: 'Password123!',
    });
    expect(r3.status).toBe(429);
    expect(r3.body.error.code).toBe('RATE_LIMIT_EXCEEDED');

    // Register limiter is independent of login limiter
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'User',
      email: 'new@example.com',
      password: 'Password123!',
    });
    expect(regRes.status).toBe(201);
  });
});
