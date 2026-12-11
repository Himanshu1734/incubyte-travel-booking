import { Router } from 'express';

export function createHealthRouter(): Router {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'travel-booking-backend',
      timestamp: new Date().toISOString(),
    });
  });

  return router;
}
