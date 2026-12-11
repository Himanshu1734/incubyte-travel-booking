import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { createDatabaseConnection, initializeDatabase } from '../../src/db/database.js';
import type { DatabaseSync } from 'node:sqlite';

describe('POST /api/auth/register', () => {
  let db: DatabaseSync;
  const jwtSecret = 'test-jwt-secret-at-least-32-characters-long';

  beforeEach(() => {
    db = createDatabaseConnection(':memory:');
    initializeDatabase(db);
  });

  afterEach(() => {
    db.close();
  });

  it('registers a new user with normalized email, hashed password, and excludes passwordHash from response', async () => {
    const app = createApp({ db, jwtSecret });

    const response = await request(app).post('/api/auth/register').send({
      name: '  Himanshu Dave  ',
      email: '  Himanshu.Dave@Example.COM ',
      password: 'StrongPassword123',
    });

    expect(response.status).toBe(201);
    expect(response.body.user).toEqual({
      id: expect.any(String),
      name: 'Himanshu Dave',
      email: 'himanshu.dave@example.com',
      role: 'USER',
      createdAt: expect.any(String),
    });
    expect(response.body.user.password).toBeUndefined();
    expect(response.body.user.passwordHash).toBeUndefined();
    expect(response.body.user.password_hash).toBeUndefined();

    const stored = db
      .prepare('SELECT email, password_hash FROM users WHERE email = ?')
      .get('himanshu.dave@example.com') as { email: string; password_hash: string } | undefined;

    expect(stored).toBeDefined();
    expect(stored?.password_hash).not.toBe('StrongPassword123');
    expect(stored?.password_hash.startsWith('$2')).toBe(true);
  });

  it('rejects invalid email address with 400', async () => {
    const app = createApp({ db, jwtSecret });

    const response = await request(app).post('/api/auth/register').send({
      name: 'Himanshu Dave',
      email: 'not-an-email',
      password: 'StrongPassword123',
    });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects missing required fields with 400', async () => {
    const app = createApp({ db, jwtSecret });

    const response = await request(app).post('/api/auth/register').send({
      email: 'himanshu@example.com',
    });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects short/invalid password with 400', async () => {
    const app = createApp({ db, jwtSecret });

    const short = await request(app).post('/api/auth/register').send({
      name: 'Himanshu Dave',
      email: 'himanshu@example.com',
      password: 'short',
    });

    expect(short.status).toBe(400);
    expect(short.body.error.code).toBe('VALIDATION_ERROR');

    const tooLong = await request(app).post('/api/auth/register').send({
      name: 'Himanshu Dave',
      email: 'himanshu@example.com',
      password: 'a'.repeat(73),
    });

    expect(tooLong.status).toBe(400);
    expect(tooLong.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects duplicate email registration (case-insensitive) with 409', async () => {
    const app = createApp({ db, jwtSecret });

    const first = await request(app).post('/api/auth/register').send({
      name: 'Himanshu Dave',
      email: 'himanshu@example.com',
      password: 'StrongPassword123',
    });
    expect(first.status).toBe(201);

    const duplicate = await request(app).post('/api/auth/register').send({
      name: 'Other User',
      email: 'HIMANSHU@Example.com',
      password: 'AnotherPassword123',
    });

    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.code).toBe('EMAIL_ALREADY_EXISTS');
  });
});
