import { z } from 'zod';
import { AppError } from '../../middleware/errorHandler.js';

const seatsSchema = z.object({
  seats: z
    .number('Seats must be a number.')
    .int('Seats must be a whole number.')
    .min(1, 'At least 1 seat must be requested.')
    .max(1_000_000, 'Requested seat quantity is too large.'),
  seatNumbers: z
    .array(z.string().trim().min(1, 'Seat number cannot be empty.'))
    .optional(),
});

export function parseBookingInput(body: unknown): { seats: number; seatNumbers?: string[] } {
  const result = seatsSchema.safeParse(body);
  if (!result.success) {
    const message = result.error.issues.map((issue) => issue.message).join(' ');
    throw new AppError(400, 'VALIDATION_ERROR', message);
  }
  const { seats, seatNumbers } = result.data;
  if (seatNumbers !== undefined) {
    if (seatNumbers.length !== seats) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Selected seatNumbers count must match seats.');
    }
    const unique = new Set(seatNumbers);
    if (unique.size !== seatNumbers.length) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Duplicate seatNumbers are not allowed.');
    }
  }
  return { seats, seatNumbers };
}

export function parseSeatQuantityInput(body: unknown): number {
  return parseBookingInput(body).seats;
}
