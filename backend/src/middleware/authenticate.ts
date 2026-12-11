import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { UserRole } from '../modules/auth/user.repository.js';
import { AppError } from './errorHandler.js';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

export function createAuthenticateMiddleware(jwtSecret: string | undefined) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!jwtSecret) {
      next(new AppError(500, 'AUTH_CONFIG_ERROR', 'Authentication is not configured.'));
      return;
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      next(new AppError(401, 'UNAUTHORIZED', 'Authentication token is required.'));
      return;
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      next(new AppError(401, 'UNAUTHORIZED', 'Authentication token is required.'));
      return;
    }

    try {
      const decoded = jwt.verify(token, jwtSecret, {
        algorithms: ['HS256'],
      });

      if (
        typeof decoded === 'string' ||
        typeof decoded.sub !== 'string' ||
        typeof decoded.email !== 'string' ||
        (decoded.role !== 'USER' && decoded.role !== 'ADMIN')
      ) {
        next(new AppError(401, 'UNAUTHORIZED', 'Invalid authentication token.'));
        return;
      }

      req.user = {
        id: decoded.sub,
        email: decoded.email,
        role: decoded.role,
      };
      next();
    } catch {
      next(new AppError(401, 'UNAUTHORIZED', 'Invalid or expired authentication token.'));
    }
  };
}
