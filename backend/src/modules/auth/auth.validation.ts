import { z } from 'zod';
import { AppError } from '../../middleware/errorHandler.js';

const emailSchema = z
  .string('Email is required.')
  .trim()
  .toLowerCase()
  .email('A valid email address is required.');

export const registerSchema = z.object({
  name: z
    .string('Name is required.')
    .trim()
    .min(1, 'Name is required.')
    .max(100, 'Name must be at most 100 characters.'),
  email: emailSchema,
  password: z
    .string('Password is required.')
    .min(8, 'Password must be at least 8 characters long.')
    .max(72, 'Password must be at most 72 characters long.')
    .refine((val) => Buffer.byteLength(val, 'utf8') <= 72, {
      message: 'Password must be at most 72 bytes.',
    }),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string('Password is required.')
    .min(1, 'Password is required.')
    .max(128, 'Password must be at most 128 characters long.'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

function parseWithSchema<T>(schema: z.ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) {
    const message = result.error.issues.map((issue) => issue.message).join(' ');
    throw new AppError(400, 'VALIDATION_ERROR', message);
  }
  return result.data;
}

export function parseRegisterInput(body: unknown): RegisterInput {
  return parseWithSchema(registerSchema, body);
}

export function parseLoginInput(body: unknown): LoginInput {
  return parseWithSchema(loginSchema, body);
}
