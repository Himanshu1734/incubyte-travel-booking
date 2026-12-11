import { type RequestHandler, Router } from 'express';
import { authorizeRole } from '../../middleware/authorize.js';
import type { TravelController } from './travel.controller.js';

export function createTravelRouter(
  controller: TravelController,
  authenticate: RequestHandler,
): Router {
  const router = Router();

  router.use(authenticate);

  // Register /search before /:id so Express does not treat "search" as an :id parameter.
  router.get('/search', controller.search);
  router.get('/', controller.list);
  router.get('/:id', controller.getById);

  router.post('/', authorizeRole('ADMIN'), controller.create);
  router.put('/:id', authorizeRole('ADMIN'), controller.update);
  router.delete('/:id', authorizeRole('ADMIN'), controller.remove);

  return router;
}
