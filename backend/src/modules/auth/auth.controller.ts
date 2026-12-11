import type { NextFunction, Request, Response } from 'express';
import type { AuthenticatedRequest } from '../../middleware/authenticate.js';
import { AppError } from '../../middleware/errorHandler.js';
import type { AuthService } from './auth.service.js';
import { parseLoginInput, parseRegisterInput } from './auth.validation.js';

export class AuthController {
  private readonly authService: AuthService;

  constructor(authService: AuthService) {
    this.authService = authService;
  }

  public register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = parseRegisterInput(req.body);
      const result = await this.authService.register(input);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  };

  public login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = parseLoginInput(req.body);
      const result = await this.authService.login(input);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  public me = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
      }
      const user = this.authService.getProfile(req.user.id);
      res.status(200).json({ user });
    } catch (error) {
      next(error);
    }
  };
}
