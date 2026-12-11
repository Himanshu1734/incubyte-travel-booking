import type { DatabaseSync } from 'node:sqlite';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  created_at: string;
}

function mapRowToUser(row: UserRow): UserRecord {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    createdAt: row.created_at,
  };
}

export function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

export class UserRepository {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  public findByEmail(email: string): UserRecord | undefined {
    const row = this.db
      .prepare('SELECT id, name, email, password_hash, created_at FROM users WHERE email = ?')
      .get(email) as UserRow | undefined;

    return row ? mapRowToUser(row) : undefined;
  }

  public findById(id: string): UserRecord | undefined {
    const row = this.db
      .prepare('SELECT id, name, email, password_hash, created_at FROM users WHERE id = ?')
      .get(id) as UserRow | undefined;

    return row ? mapRowToUser(row) : undefined;
  }

  public create(user: UserRecord): UserRecord {
    this.db
      .prepare(
        'INSERT INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)',
      )
      .run(user.id, user.name, user.email, user.passwordHash, user.createdAt);

    return user;
  }
}
