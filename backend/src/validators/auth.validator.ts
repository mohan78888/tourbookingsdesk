import { z } from 'zod';

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .refine(
    (val) => Buffer.byteLength(val, 'utf8') <= 72,
    'Password cannot exceed 72 bytes'
  );

export const signupSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required').max(50),
  lastName: z.string().trim().min(1, 'Last name is required').max(50),
  email: z.string().trim().email('Please provide a valid email address'),
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const socialLoginSchema = z.object({
  idToken: z.string().min(1, 'OAuth ID token is required for social login'),
});

export const updateProfileSchema = z.object({
  firstName: z.string().min(2).max(50).optional(),
  lastName: z.string().min(2).max(50).optional(),
  profileImage: z
    .string()
    .trim()
    .max(2048, 'Profile image URL cannot exceed 2048 characters')
    .refine((val) => {
      if (val === '') return true;
      try {
        return new URL(val).protocol === 'https:';
      } catch {
        return false;
      }
    }, 'Profile image must be a valid https:// URL')
    .optional(),
});

export const googleAuthSchema = z.object({
  idToken: z.string().min(1, 'Google ID token is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Password reset token is required'),
  password: passwordSchema,
});
