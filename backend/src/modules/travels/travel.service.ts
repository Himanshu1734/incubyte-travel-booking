import crypto from 'node:crypto';
import { AppError } from '../../middleware/errorHandler.js';
import type { BookingRepository } from '../bookings/booking.repository.js';
import type { TravelRepository } from './travel.repository.js';
import type {
  CreateTravelInput,
  TravelRecord,
  TravelSearchFilters,
  UpdateTravelInput,
} from './travel.types.js';

export interface TravelServiceOptions {
  travelRepository: TravelRepository;
  bookingRepository?: BookingRepository;
  now?: () => Date;
}

export class TravelService {
  private readonly travelRepository: TravelRepository;
  private readonly bookingRepository: BookingRepository | undefined;
  private readonly now: () => Date;

  constructor(options: TravelServiceOptions) {
    this.travelRepository = options.travelRepository;
    this.bookingRepository = options.bookingRepository;
    this.now = options.now ?? (() => new Date());
  }

  public createTravel(input: CreateTravelInput): TravelRecord {
    const nowDate = this.now();
    if (Date.parse(input.departureTime) <= nowDate.getTime()) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Departure time must be in the future.');
    }

    const existing = this.travelRepository.findByCode(input.travelCode);
    if (existing) {
      throw new AppError(409, 'TRAVEL_CODE_EXISTS', 'A travel service with this code already exists.');
    }

    const timestamp = nowDate.toISOString();
    return this.travelRepository.create({
      id: crypto.randomUUID(),
      ...input,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
  }

  public listUpcomingTravels(): TravelRecord[] {
    return this.travelRepository.listUpcoming(this.now().toISOString());
  }

  public searchTravels(filters: TravelSearchFilters): TravelRecord[] {
    return this.travelRepository.searchUpcoming(filters, this.now().toISOString());
  }

  public getTravelById(id: string): TravelRecord {
    const travel = this.travelRepository.findById(id);
    if (!travel) {
      throw new AppError(404, 'TRAVEL_NOT_FOUND', 'Travel service not found.');
    }
    return travel;
  }

  public updateTravel(id: string, input: UpdateTravelInput): TravelRecord {
    const existing = this.getTravelById(id);
    const conflict = this.travelRepository.findByCode(input.travelCode);
    if (conflict && conflict.id !== id) {
      throw new AppError(409, 'TRAVEL_CODE_EXISTS', 'A travel service with this code already exists.');
    }

    const confirmedSeats = this.bookingRepository?.countConfirmedSeatsForTravel(id) ?? 0;
    if (confirmedSeats > 0) {
      if (Date.parse(input.departureTime) <= this.now().getTime()) {
        throw new AppError(
          409,
          'TRAVEL_DEPARTED',
          'Cannot move departure time into the past when confirmed bookings exist.',
        );
      }
      if (input.totalSeats < confirmedSeats) {
        throw new AppError(
          409,
          'INVENTORY_CONFLICT',
          'Total seat capacity cannot be reduced below confirmed booked seats.',
        );
      }
      if (input.availableSeats !== input.totalSeats - confirmedSeats) {
        throw new AppError(
          409,
          'INVENTORY_CONFLICT',
          'Available seats must equal total seats minus confirmed booked seats.',
        );
      }
    }

    return this.travelRepository.update({
      ...existing,
      ...input,
      updatedAt: this.now().toISOString(),
    });
  }

  public deleteTravel(id: string): void {
    const bookingCount = this.bookingRepository?.countAllForTravel(id) ?? 0;
    if (bookingCount > 0) {
      throw new AppError(
        409,
        'TRAVEL_HAS_BOOKINGS',
        'Cannot delete a travel service that has existing booking records.',
      );
    }

    const deleted = this.travelRepository.deleteById(id);
    if (!deleted) {
      throw new AppError(404, 'TRAVEL_NOT_FOUND', 'Travel service not found.');
    }
  }

  public addSeats(id: string, seats: number): TravelRecord {
    const existing = this.getTravelById(id);
    const nowDate = this.now();

    if (Date.parse(existing.departureTime) <= nowDate.getTime()) {
      throw new AppError(
        409,
        'TRAVEL_DEPARTED',
        'Cannot add seats to a travel service that has already departed.',
      );
    }

    if (
      !Number.isSafeInteger(existing.totalSeats + seats) ||
      !Number.isSafeInteger(existing.availableSeats + seats)
    ) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Seat addition exceeds safe integer limits.');
    }

    const updated = this.travelRepository.addSeats(id, seats, nowDate.toISOString());
    if (!updated) {
      throw new AppError(404, 'TRAVEL_NOT_FOUND', 'Travel service not found.');
    }
    return updated;
  }
}
