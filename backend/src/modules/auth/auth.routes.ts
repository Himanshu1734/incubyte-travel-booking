import { type RequestHandler, Router } from 'express';
import type { AuthController } from './auth.controller.js';

export function createAuthRouter(
  controller: AuthController,
  authenticate: RequestHandler,
  loginLimiter?: RequestHandler,
  registerLimiter?: RequestHandler,
): Router {
  const router = Router();

  if (registerLimiter) {
    router.post('/register', registerLimiter, controller.register);
  } else {
    router.post('/register', controller.register);
  }

  if (loginLimiter) {
    router.post('/login', loginLimiter, controller.login);
  } else {
    router.post('/login', controller.login);
  }

  router.get('/me', authenticate, controller.me);

  return router;
}
