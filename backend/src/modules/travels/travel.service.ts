import crypto from 'node:crypto';
import { AppError } from '../../middleware/errorHandler.js';
import type { TravelRepository } from './travel.repository.js';
import type {
  CreateTravelInput,
  TravelRecord,
  TravelSearchFilters,
  UpdateTravelInput,
} from './travel.types.js';

export interface TravelServiceOptions {
  travelRepository: TravelRepository;
  now?: () => Date;
}

export class TravelService {
  private readonly travelRepository: TravelRepository;
  private readonly now: () => Date;

  constructor(options: TravelServiceOptions) {
    this.travelRepository = options.travelRepository;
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

    return this.travelRepository.update({
      ...existing,
      ...input,
      updatedAt: this.now().toISOString(),
    });
  }

  public deleteTravel(id: string): void {
    const deleted = this.travelRepository.deleteById(id);
    if (!deleted) {
      throw new AppError(404, 'TRAVEL_NOT_FOUND', 'Travel service not found.');
    }
  }
}
