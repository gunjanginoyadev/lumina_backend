import { z } from 'zod';

export const registerBodySchema = z.object({
  firstName: z.string('First name is required').trim().min(1, 'First name is required'),
  lastName: z.string('Last name is required').trim().min(1, 'Last name is required'),
  email: z
    .email('Enter a valid email address').trim()
    .transform((v) => v.toLowerCase()),
  password: z
    .string('Password is required')
    .min(8, 'Password must be at least 8 characters'),
});

export const loginBodySchema = z.object({
  email: z
    .email('Enter a valid email address').trim()
    .transform((v) => v.toLowerCase()),
  password: z.string('Password is required').min(8, 'Password must be at least 8 characters'),
});

export const refreshTokenBodySchema = z.object({
  refreshToken: z.string('Refresh token is required'),
});

export type RegisterBody = z.infer<typeof registerBodySchema>;
export type LoginBody = z.infer<typeof loginBodySchema>;
export type RefreshTokenBody = z.infer<typeof refreshTokenBodySchema>;