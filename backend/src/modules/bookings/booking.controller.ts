import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from '../../middleware/authenticate.js';
import { AppError } from '../../middleware/errorHandler.js';
import type { BookingService } from './booking.service.js';
import { parseSeatQuantityInput } from './booking.validation.js';

export class BookingController {
  private readonly bookingService: BookingService;

  constructor(bookingService: BookingService) {
    this.bookingService = bookingService;
  }

  public bookTravel = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
      }
      const seats = parseSeatQuantityInput(req.body);
      const booking = this.bookingService.createBooking(req.user.id, String(req.params.id), seats);
      res.status(201).json({ booking });
    } catch (error) {
      next(error);
    }
  };

  public listMine = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
      }
      const bookings = this.bookingService.listUserBookings(req.user.id);
      res.status(200).json({ bookings });
    } catch (error) {
      next(error);
    }
  };

  public cancel = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
      }
      const booking = this.bookingService.cancelBooking(req.user.id, String(req.params.id));
      res.status(200).json({ booking });
    } catch (error) {
      next(error);
    }
  };
}
