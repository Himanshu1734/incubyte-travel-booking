import cors from 'cors';
import express, { type Express } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { createAuthenticateMiddleware } from './middleware/authenticate.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { createAuthRateLimiter } from './middleware/rateLimit.js';
import { AuthController } from './modules/auth/auth.controller.js';
import { createAuthRouter } from './modules/auth/auth.routes.js';
import { AuthService } from './modules/auth/auth.service.js';
import { UserRepository } from './modules/auth/user.repository.js';
import { BookingController } from './modules/bookings/booking.controller.js';
import { BookingRepository } from './modules/bookings/booking.repository.js';
import { createBookingRouter } from './modules/bookings/booking.routes.js';
import { BookingService } from './modules/bookings/booking.service.js';
import { TravelController } from './modules/travels/travel.controller.js';
import { TravelRepository } from './modules/travels/travel.repository.js';
import { createTravelRouter } from './modules/travels/travel.routes.js';
import { TravelService } from './modules/travels/travel.service.js';
import { createHealthRouter } from './routes/health.routes.js';

export interface CreateAppOptions {
  corsOrigin?: string;
  db?: DatabaseSync;
  jwtSecret?: string;
  jwtExpiresIn?: string;
  now?: () => Date;
  authRateLimitWindowMs?: number;
  authRateLimitMax?: number;
}

export function createApp(options: CreateAppOptions = {}): Express {
  const app = express();

  app.use(
    cors({
      origin: options.corsOrigin ?? 'http://localhost:5173',
    }),
  );
  app.use(express.json());

  app.use('/api', createHealthRouter());

  if (options.db) {
    const userRepository = new UserRepository(options.db);
    const authService = new AuthService({
      userRepository,
      jwtSecret: options.jwtSecret,
      jwtExpiresIn: options.jwtExpiresIn,
    });
    const authController = new AuthController(authService);
    const authenticate = createAuthenticateMiddleware(options.jwtSecret);
    const loginLimiter = createAuthRateLimiter({
      windowMs: options.authRateLimitWindowMs,
      max: options.authRateLimitMax,
    });
    const registerLimiter = createAuthRateLimiter({
      windowMs: options.authRateLimitWindowMs,
      max: options.authRateLimitMax,
    });
    app.use('/api/auth', createAuthRouter(authController, authenticate, loginLimiter, registerLimiter));

    const travelRepository = new TravelRepository(options.db);
    const bookingRepository = new BookingRepository(options.db);
    const bookingService = new BookingService({
      bookingRepository,
      travelRepository,
      now: options.now,
    });
    const bookingController = new BookingController(bookingService);

    const travelService = new TravelService({
      travelRepository,
      bookingRepository,
      now: options.now,
    });
    const travelController = new TravelController(travelService);
    app.use('/api/travels', createTravelRouter(travelController, authenticate, bookingController));
    app.use('/api/bookings', createBookingRouter(bookingController, authenticate));
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
