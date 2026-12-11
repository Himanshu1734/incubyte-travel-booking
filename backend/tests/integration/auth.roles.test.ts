import bcrypt from 'bcryptjs';
import express from 'express';
import type { DatabaseSync } from 'node:sqlite';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { createDatabaseConnection, initializeDatabase } from '../../src/db/database.js';
import { createAuthenticateMiddleware } from '../../src/middleware/authenticate.js';
import { authorizeRole } from '../../src/middleware/authorize.js';
import { errorHandler } from '../../src/middleware/errorHandler.js';

describe('Role-Based Authorization', () => {
  let db: DatabaseSync;
  const jwtSecret = 'test-jwt-secret-at-least-32-characters-long';

  beforeEach(() => {
    db = createDatabaseConnection(':memory:');
    initializeDatabase(db);
  });

  afterEach(() => {
    db.close();
  });

  it('always assigns USER role on public registration even if ADMIN is requested', async () => {
    const app = createApp({ db, jwtSecret });

    const response = await request(app).post('/api/auth/register').send({
      name: 'Himanshu Dave',
      email: 'himanshu@example.com',
      password: 'StrongPassword123',
      role: 'ADMIN',
    });

    expect(response.status).toBe(201);
    expect(response.body.user.role).toBe('USER');

    const row = db
      .prepare('SELECT role FROM users WHERE email = ?')
      .get('himanshu@example.com') as { role: string } | undefined;
    expect(row?.role).toBe('USER');
  });

  it('enforces 401 for unauthenticated, 403 for USER, and 200 for ADMIN on admin-only routes', async () => {
    const authApp = createApp({ db, jwtSecret });
    const protectedApp = express();
    const authenticate = createAuthenticateMiddleware(jwtSecret);
    protectedApp.get('/api/test-admin', authenticate, authorizeRole('ADMIN'), (_req, res) => {
      res.status(200).json({ ok: true });
    });
    protectedApp.use(errorHandler);

    // 1. Unauthenticated -> 401
    const unauthRes = await request(protectedApp).get('/api/test-admin');
    expect(unauthRes.status).toBe(401);

    // 2. USER -> 403
    await request(authApp).post('/api/auth/register').send({
      name: 'Regular User',
      email: 'user@example.com',
      password: 'StrongPassword123',
    });
    const userLogin = await request(authApp).post('/api/auth/login').send({
      email: 'user@example.com',
      password: 'StrongPassword123',
    });
    const userRes = await request(protectedApp)
      .get('/api/test-admin')
      .set('Authorization', `Bearer ${userLogin.body.token}`);
    expect(userRes.status).toBe(403);
    expect(userRes.body.error.code).toBe('FORBIDDEN');

    // 3. ADMIN -> 200
    const adminHash = await bcrypt.hash('AdminPassword123', 10);
    db.prepare(
      'INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    ).run('admin-1', 'Admin User', 'admin@example.com', adminHash, 'ADMIN', new Date().toISOString());

    const adminLogin = await request(authApp).post('/api/auth/login').send({
      email: 'admin@example.com',
      password: 'AdminPassword123',
    });
    const adminRes = await request(protectedApp)
      .get('/api/test-admin')
      .set('Authorization', `Bearer ${adminLogin.body.token}`);
    expect(adminRes.status).toBe(200);
    expect(adminRes.body).toEqual({ ok: true });
  });
});
