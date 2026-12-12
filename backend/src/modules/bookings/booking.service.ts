import crypto from 'node:crypto';
import { AppError } from '../../middleware/errorHandler.js';
import type { TravelRepository } from '../travels/travel.repository.js';
import type { BookingRepository } from './booking.repository.js';
import type { BookingWithTravel, TravelSeatAvailability } from './booking.types.js';
import { generateSeatNumbers } from './seatLayout.js';

export interface BookingServiceOptions {
  bookingRepository: BookingRepository;
  travelRepository: TravelRepository;
  now?: () => Date;
}

export class BookingService {
  private readonly bookingRepository: BookingRepository;
  private readonly travelRepository: TravelRepository;
  private readonly now: () => Date;

  constructor(options: BookingServiceOptions) {
    this.bookingRepository = options.bookingRepository;
    this.travelRepository = options.travelRepository;
    this.now = options.now ?? (() => new Date());
  }

  public getTravelSeatAvailability(travelId: string): TravelSeatAvailability {
    const travel = this.travelRepository.findById(travelId);
    if (!travel) {
      throw new AppError(404, 'TRAVEL_NOT_FOUND', 'Travel service not found.');
    }
    const bookedSeats = this.bookingRepository.getBookedSeatsForTravel(travelId);
    return {
      travelId: travel.id,
      category: travel.category,
      totalSeats: travel.totalSeats,
      availableSeats: travel.availableSeats,
      bookedSeats,
    };
  }

  public createBooking(
    userId: string,
    travelId: string,
    seats: number,
    seatNumbers?: string[],
  ): BookingWithTravel {
    const nowIso = this.now().toISOString();

    return this.bookingRepository.runInTransaction(() => {
      const travel = this.travelRepository.findById(travelId);
      if (!travel) {
        throw new AppError(404, 'TRAVEL_NOT_FOUND', 'Travel service not found.');
      }

      if (Date.parse(travel.departureTime) <= Date.parse(nowIso)) {
        throw new AppError(409, 'TRAVEL_DEPARTED', 'Cannot book a travel service that has already departed.');
      }

      const totalPricePaise = travel.pricePaise * seats;
      if (!Number.isSafeInteger(totalPricePaise) || totalPricePaise <= 0) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Calculated booking total exceeds safe integer limits.');
      }

      if (seatNumbers && seatNumbers.length > 0) {
        const validSeats = new Set(generateSeatNumbers(travel.category, travel.totalSeats));
        for (const seat of seatNumbers) {
          if (!validSeats.has(seat)) {
            throw new AppError(400, 'INVALID_SEAT', `Seat ${seat} is not valid for this travel service.`);
          }
        }
      }

      const decremented = this.bookingRepository.decrementSeatsIfAvailable(travelId, seats, nowIso);
      if (!decremented) {
        throw new AppError(409, 'INSUFFICIENT_SEATS', 'Not enough seats available for this travel service.');
      }

      const bookingId = crypto.randomUUID();
      const bookingReference = `BK-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

      this.bookingRepository.create({
        id: bookingId,
        bookingReference,
        userId,
        travelId,
        seats,
        unitPricePaise: travel.pricePaise,
        totalPricePaise,
        status: 'CONFIRMED',
        bookedAt: nowIso,
        cancelledAt: null,
      });

      if (seatNumbers && seatNumbers.length > 0) {
        try {
          this.bookingRepository.insertBookingSeats(bookingId, travelId, seatNumbers, nowIso);
        } catch (err) {
          if (err instanceof Error && err.message.includes('UNIQUE constraint failed')) {
            throw new AppError(409, 'SEAT_ALREADY_BOOKED', 'One or more selected seats are already booked.');
          }
          throw err;
        }
      }

      return {
        id: bookingId,
        bookingReference,
        userId,
        travelId,
        seats,
        seatNumbers: seatNumbers ?? [],
        unitPricePaise: travel.pricePaise,
        totalPricePaise,
        status: 'CONFIRMED',
        bookedAt: nowIso,
        cancelledAt: null,
        travel: {
          id: travel.id,
          travelCode: travel.travelCode,
          name: travel.name,
          category: travel.category,
          origin: travel.origin,
          destination: travel.destination,
          departureTime: travel.departureTime,
          arrivalTime: travel.arrivalTime,
        },
      };
    });
  }

  public listUserBookings(userId: string): BookingWithTravel[] {
    return this.bookingRepository.findByUserId(userId);
  }

  public cancelBooking(userId: string, bookingId: string): BookingWithTravel {
    const nowIso = this.now().toISOString();

    return this.bookingRepository.runInTransaction(() => {
      const existing = this.bookingRepository.findById(bookingId);
      if (!existing) {
        throw new AppError(404, 'BOOKING_NOT_FOUND', 'Booking not found.');
      }

      if (existing.userId !== userId) {
        throw new AppError(403, 'FORBIDDEN', 'You do not have permission to cancel this booking.');
      }

      if (existing.status === 'CANCELLED') {
        throw new AppError(409, 'BOOKING_ALREADY_CANCELLED', 'Booking has already been cancelled.');
      }

      if (Date.parse(existing.travel.departureTime) <= Date.parse(nowIso)) {
        throw new AppError(409, 'TRAVEL_DEPARTED', 'Cannot cancel a booking after departure.');
      }

      const marked = this.bookingRepository.markCancelledIfConfirmed(bookingId, nowIso);
      if (!marked) {
        throw new AppError(409, 'BOOKING_ALREADY_CANCELLED', 'Booking has already been cancelled.');
      }

      const restored = this.bookingRepository.restoreSeats(existing.travelId, existing.seats, nowIso);
      if (!restored) {
        throw new AppError(409, 'INVENTORY_CONFLICT', 'Unable to restore seats within travel capacity.');
      }

      this.bookingRepository.cancelBookingSeats(bookingId);

      return {
        ...existing,
        status: 'CANCELLED',
        cancelledAt: nowIso,
      };
    });
  }
}
