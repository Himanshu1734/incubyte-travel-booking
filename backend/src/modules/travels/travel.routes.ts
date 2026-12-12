import { type RequestHandler, Router } from 'express';
import { authorizeRole } from '../../middleware/authorize.js';
import type { BookingController } from '../bookings/booking.controller.js';
import type { TravelController } from './travel.controller.js';

export function createTravelRouter(
  controller: TravelController,
  authenticate: RequestHandler,
  bookingController?: BookingController,
): Router {
  const router = Router();

  router.use(authenticate);

  // Register /search before /:id so Express does not treat "search" as an :id parameter.
  router.get('/search', controller.search);
  router.get('/', controller.list);
  router.get('/:id', controller.getById);

  if (bookingController) {
    router.get('/:id/seats', bookingController.getTravelSeats);
    router.post('/:id/book', bookingController.bookTravel);
  }

  router.post('/', authorizeRole('ADMIN'), controller.create);
  router.post('/:id/add-seats', authorizeRole('ADMIN'), controller.addSeats);
  router.put('/:id', authorizeRole('ADMIN'), controller.update);
  router.delete('/:id', authorizeRole('ADMIN'), controller.remove);

  return router;
}
