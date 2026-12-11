import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { getConfig } from '../config/env.js';
import { createDatabaseConnection, initializeDatabase } from '../db/database.js';
import { UserRepository } from '../modules/auth/user.repository.js';

async function main(): Promise<void> {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password || password.length < 8) {
    console.error(
      'Usage: set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD (min 8 chars) environment variables.',
    );
    process.exit(1);
  }

  const config = getConfig();
  const db = createDatabaseConnection(config.databasePath);
  try {
    initializeDatabase(db);
    const userRepository = new UserRepository(db);
    const existing = userRepository.findByEmail(email);

    if (existing) {
      db.prepare('UPDATE users SET role = ? WHERE id = ?').run('ADMIN', existing.id);
      console.log(`Updated existing user ${email} to ADMIN role.`);
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    userRepository.create({
      id: crypto.randomUUID(),
      name,
      email,
      passwordHash,
      role: 'ADMIN',
      createdAt: new Date().toISOString(),
    });

    console.log(`Provisioned new ADMIN user: ${email}`);
  } finally {
    db.close();
  }
}

void main();
