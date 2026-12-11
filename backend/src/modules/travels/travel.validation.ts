import { z } from 'zod';
import { AppError } from '../../middleware/errorHandler.js';
import {
  type CreateTravelInput,
  TRAVEL_CATEGORIES,
  type TravelSearchFilters,
} from './travel.types.js';

const isoUtcDateSchema = z
  .string('Timestamp is required.')
  .trim()
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: 'Date/time must be a valid ISO-8601 timestamp.',
  })
  .transform((value) => new Date(value).toISOString());

export const travelPayloadSchema = z
  .object({
    travelCode: z.string('Travel code is required.').trim().min(1, 'Travel code is required.').max(40),
    name: z.string('Travel name is required.').trim().min(1, 'Travel name is required.').max(120),
    category: z.enum(TRAVEL_CATEGORIES, {
      error: `Category must be one of: ${TRAVEL_CATEGORIES.join(', ')}.`,
    }),
    origin: z.string('Origin city is required.').trim().min(1, 'Origin city is required.').max(80),
    destination: z
      .string('Destination city is required.')
      .trim()
      .min(1, 'Destination city is required.')
      .max(80),
    departureTime: isoUtcDateSchema,
    arrivalTime: isoUtcDateSchema,
    pricePaise: z
      .number('Price in paise must be a number.')
      .int('Price in paise must be a whole integer.')
      .positive('Price in paise must be greater than zero.'),
    totalSeats: z
      .number('Total seats must be a number.')
      .int('Total seats must be a whole number.')
      .positive('Total seats must be greater than zero.'),
    availableSeats: z
      .number('Available seats must be a number.')
      .int('Available seats must be a whole number.')
      .min(0, 'Available seats cannot be negative.'),
  })
  .superRefine((data, ctx) => {
    if (data.origin.toLowerCase() === data.destination.toLowerCase()) {
      ctx.addIssue({
        code: 'custom',
        path: ['destination'],
        message: 'Origin and destination cannot be identical.',
      });
    }

    if (Date.parse(data.departureTime) >= Date.parse(data.arrivalTime)) {
      ctx.addIssue({
        code: 'custom',
        path: ['arrivalTime'],
        message: 'Departure time must precede arrival time.',
      });
    }

    if (data.availableSeats > data.totalSeats) {
      ctx.addIssue({
        code: 'custom',
        path: ['availableSeats'],
        message: 'Available seats cannot exceed total seat capacity.',
      });
    }
  });

export function parseTravelInput(body: unknown): CreateTravelInput {
  const result = travelPayloadSchema.safeParse(body);
  if (!result.success) {
    const message = result.error.issues.map((issue) => issue.message).join(' ');
    throw new AppError(400, 'VALIDATION_ERROR', message);
  }
  return result.data;
}

export function parseTravelSearchQuery(query: Record<string, unknown>): TravelSearchFilters {
  const filters: TravelSearchFilters = {};

  if (typeof query.name === 'string' && query.name.trim()) {
    filters.name = query.name.trim();
  }
  if (typeof query.travelCode === 'string' && query.travelCode.trim()) {
    filters.travelCode = query.travelCode.trim();
  }
  if (typeof query.origin === 'string' && query.origin.trim()) {
    filters.origin = query.origin.trim();
  }
  if (typeof query.destination === 'string' && query.destination.trim()) {
    filters.destination = query.destination.trim();
  }

  if (typeof query.category === 'string' && query.category.trim()) {
    const cat = query.category.trim();
    if (!TRAVEL_CATEGORIES.includes(cat as (typeof TRAVEL_CATEGORIES)[number])) {
      throw new AppError(
        400,
        'VALIDATION_ERROR',
        `Category must be one of: ${TRAVEL_CATEGORIES.join(', ')}.`,
      );
    }
    filters.category = cat as (typeof TRAVEL_CATEGORIES)[number];
  }

  if (typeof query.departureFrom === 'string' && query.departureFrom.trim()) {
    const parsed = Date.parse(query.departureFrom.trim());
    if (Number.isNaN(parsed)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid departureFrom date.');
    }
    filters.departureFrom = new Date(parsed).toISOString();
  }

  if (typeof query.departureTo === 'string' && query.departureTo.trim()) {
    const parsed = Date.parse(query.departureTo.trim());
    if (Number.isNaN(parsed)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid departureTo date.');
    }
    filters.departureTo = new Date(parsed).toISOString();
  }

  if (
    filters.departureFrom &&
    filters.departureTo &&
    Date.parse(filters.departureFrom) > Date.parse(filters.departureTo)
  ) {
    throw new AppError(400, 'VALIDATION_ERROR', 'departureFrom cannot be after departureTo.');
  }

  if (typeof query.minPricePaise === 'string' && query.minPricePaise.trim()) {
    const min = Number(query.minPricePaise);
    if (!Number.isInteger(min) || min < 0) {
      throw new AppError(400, 'VALIDATION_ERROR', 'minPricePaise must be a non-negative integer.');
    }
    filters.minPricePaise = min;
  }

  if (typeof query.maxPricePaise === 'string' && query.maxPricePaise.trim()) {
    const max = Number(query.maxPricePaise);
    if (!Number.isInteger(max) || max < 0) {
      throw new AppError(400, 'VALIDATION_ERROR', 'maxPricePaise must be a non-negative integer.');
    }
    filters.maxPricePaise = max;
  }

  if (
    filters.minPricePaise !== undefined &&
    filters.maxPricePaise !== undefined &&
    filters.minPricePaise > filters.maxPricePaise
  ) {
    throw new AppError(400, 'VALIDATION_ERROR', 'minPricePaise cannot exceed maxPricePaise.');
  }

  if (query.onlyAvailable === 'true' || query.onlyAvailable === '1') {
    filters.onlyAvailable = true;
  }

  return filters;
}
