import { z } from 'zod';
import { AppError } from '../../middleware/errorHandler.js';

const seatsSchema = z.object({
  seats: z
    .number('Seats must be a number.')
    .int('Seats must be a whole number.')
    .min(1, 'At least 1 seat must be requested.')
    .max(1_000_000, 'Requested seat quantity is too large.'),
});

export function parseSeatQuantityInput(body: unknown): number {
  const result = seatsSchema.safeParse(body);
  if (!result.success) {
    const message = result.error.issues.map((issue) => issue.message).join(' ');
    throw new AppError(400, 'VALIDATION_ERROR', message);
  }
  return result.data.seats;
}
