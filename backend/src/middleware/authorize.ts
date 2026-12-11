import type { NextFunction, Response } from 'express';
import type { UserRole } from '../modules/auth/user.repository.js';
import type { AuthenticatedRequest } from './authenticate.js';
import { AppError } from './errorHandler.js';

export function authorizeRole(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, 'UNAUTHORIZED', 'Authentication is required.'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new AppError(403, 'FORBIDDEN', 'You do not have permission to perform this action.'));
      return;
    }

    next();
  };
}
