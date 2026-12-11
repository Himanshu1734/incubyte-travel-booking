import dotenv from 'dotenv';
import path from 'node:path';

dotenv.config({ quiet: true } as Parameters<typeof dotenv.config>[0]);

export interface AppConfig {
  port: number;
  nodeEnv: string;
  databasePath: string;
  corsOrigin: string;
  jwtSecret: string | undefined;
  jwtExpiresIn: string;
}

export function getConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsedPort = Number(env.PORT ?? 4000);
  const port = Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 4000;

  return {
    port,
    nodeEnv: env.NODE_ENV ?? 'development',
    databasePath: env.DATABASE_PATH ?? path.resolve(process.cwd(), 'data', 'travel-booking.sqlite'),
    corsOrigin: env.CORS_ORIGIN ?? 'http://localhost:5173',
    jwtSecret: env.JWT_SECRET?.trim() || undefined,
    jwtExpiresIn: env.JWT_EXPIRES_IN?.trim() || '1h',
  };
}
