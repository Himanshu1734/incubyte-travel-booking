import cors from 'cors';
import express, { type Express } from 'express';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export interface CreateAppOptions {
  corsOrigin?: string;
}

export function createApp(options: CreateAppOptions = {}): Express {
  const app = express();

  app.use(
    cors({
      origin: options.corsOrigin ?? 'http://localhost:5173',
    }),
  );
  app.use(express.json());

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
