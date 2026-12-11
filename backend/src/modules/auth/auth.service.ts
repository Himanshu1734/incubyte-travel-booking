import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import crypto from 'node:crypto';
import { AppError } from '../../middleware/errorHandler.js';
import type { LoginInput, RegisterInput } from './auth.validation.js';
import { type PublicUser, toPublicUser, type UserRepository } from './user.repository.js';

const BCRYPT_SALT_ROUNDS = 10;
const INVALID_CREDENTIALS_MESSAGE = 'Invalid email or password.';

export interface AuthServiceOptions {
  userRepository: UserRepository;
  jwtSecret?: string;
  jwtExpiresIn?: string;
}

export interface RegisterResult {
  user: PublicUser;
}

export interface LoginResult {
  token: string;
  user: PublicUser;
}

export class AuthService {
  private readonly userRepository: UserRepository;
  private readonly jwtSecret: string | undefined;
  private readonly jwtExpiresIn: string;

  constructor(options: AuthServiceOptions) {
    this.userRepository = options.userRepository;
    this.jwtSecret = options.jwtSecret;
    this.jwtExpiresIn = options.jwtExpiresIn ?? '1h';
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
      role: 'USER',
      createdAt: new Date().toISOString(),
    });

    return {
      user: toPublicUser(created),
    };
  }

  public async login(input: LoginInput): Promise<LoginResult> {
    if (!this.jwtSecret) {
      throw new AppError(500, 'AUTH_CONFIG_ERROR', 'Authentication is not configured.');
    }

    const user = this.userRepository.findByEmail(input.email);
    if (!user) {
      throw new AppError(401, 'INVALID_CREDENTIALS', INVALID_CREDENTIALS_MESSAGE);
    }

    const passwordMatches = await bcrypt.compare(input.password, user.passwordHash);
    if (!passwordMatches) {
      throw new AppError(401, 'INVALID_CREDENTIALS', INVALID_CREDENTIALS_MESSAGE);
    }

    const signOptions: SignOptions = {
      algorithm: 'HS256',
      expiresIn: this.jwtExpiresIn as SignOptions['expiresIn'],
      subject: user.id,
    };

    const token = jwt.sign({ email: user.email, role: user.role }, this.jwtSecret, signOptions);

    return {
      token,
      user: toPublicUser(user),
    };
  }

  public getProfile(userId: string): PublicUser {
    const user = this.userRepository.findById(userId);
    if (!user) {
      throw new AppError(401, 'UNAUTHORIZED', 'Authenticated user not found.');
    }
    return toPublicUser(user);
  }
}
