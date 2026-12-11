import { z } from 'zod';
import { AppError } from '../../middleware/errorHandler.js';

export const registerSchema = z.object({
  name: z
    .string('Name is required.')
    .trim()
    .min(1, 'Name is required.')
    .max(100, 'Name must be at most 100 characters.'),
  email: z
    .string('Email is required.')
    .trim()
    .toLowerCase()
    .email('A valid email address is required.'),
  password: z
    .string('Password is required.')
    .min(8, 'Password must be at least 8 characters long.')
    .max(128, 'Password must be at most 128 characters long.'),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export function parseRegisterInput(body: unknown): RegisterInput {
  const result = registerSchema.safeParse(body);
  if (!result.success) {
    const message = result.error.issues.map((issue) => issue.message).join(' ');
    throw new AppError(400, 'VALIDATION_ERROR', message);
  }
  return result.data;
}
