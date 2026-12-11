import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { AppError } from '../../middleware/errorHandler.js';
import type { RegisterInput } from './auth.validation.js';
import { type PublicUser, toPublicUser, type UserRepository } from './user.repository.js';

const BCRYPT_SALT_ROUNDS = 10;

export interface AuthServiceOptions {
  userRepository: UserRepository;
}

export interface RegisterResult {
  user: PublicUser;
}

export class AuthService {
  private readonly userRepository: UserRepository;

  constructor(options: AuthServiceOptions) {
    this.userRepository = options.userRepository;
  }

  public async register(input: RegisterInput): Promise<RegisterResult> {
    const existing = this.userRepository.findByEmail(input.email);
    if (existing) {
      throw new AppError(409, 'EMAIL_ALREADY_EXISTS', 'An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);
    const created = this.userRepository.create({
      id: crypto.randomUUID(),
      name: input.name,
      email: input.email,
      passwordHash,
      createdAt: new Date().toISOString(),
    });

    return {
      user: toPublicUser(created),
    };
  }
}
