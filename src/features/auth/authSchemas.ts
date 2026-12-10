import { z } from 'zod';

/**
 * Official public DummyJSON educational demonstration account.
 * Used strictly for optional form autofill; never bypasses the live login API.
 */
export const DEMO_ACCOUNT = {
  username: 'emilys',
  password: 'emilyspass',
} as const;

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Please enter your username.'),
  // Preserve exact password characters without unintended trimming.
  password: z.string().min(1, 'Please enter your password.'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Please enter your full name (at least 2 characters).')
      .max(80, 'Full name must be 80 characters or fewer.'),
    email: z
      .string()
      .trim()
      .min(1, 'Please enter an email address.')
      .email('Please enter a valid email address.'),
    username: z
      .string()
      .trim()
      .min(3, 'Username must be at least 3 characters.')
      .max(30, 'Username must be 30 characters or fewer.')
      .regex(
        /^[a-zA-Z0-9._-]+$/,
        'Username may only contain letters, numbers, dots, underscores, and hyphens.',
      ),
    // Preserve exact password characters without unintended trimming.
    password: z.string().min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;
