import { z } from 'zod';
import mongoose from 'mongoose';

// Helper function to normalize and validate website URLs
const normalizeWebsite = (url) => {
  if (!url || url.trim() === '') {
    return '';
  }
  let trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = `https://${trimmed}`;
  }
  return trimmed;
};

// URL validation regex pattern
const urlPattern = /^(https?:\/\/)?([\w.-]+)+[\w\-_~:/?#[\]@!$&'()*+,;=.]+$/i;

export const updateProfileSchema = z.object({
  body: z
    .object({
      fullName: z
        .string()
        .min(2, 'Full name must be at least 2 characters')
        .max(50, 'Full name cannot exceed 50 characters')
        .optional(),
      bio: z.string().max(160, 'Bio cannot exceed 160 characters').optional(),
      location: z.string().max(50, 'Location cannot exceed 50 characters').optional(),
      website: z
        .string()
        .max(100, 'Website URL cannot exceed 100 characters')
        .transform(normalizeWebsite)
        .refine((val) => val === '' || urlPattern.test(val), {
          message: 'Please provide a valid website URL',
        })
        .optional(),
      avatar: z.string().optional(),
      coverImage: z.string().optional(),
      username: z.undefined({
        invalid_type_error: 'Username cannot be modified',
      }),
      email: z.undefined({
        invalid_type_error: 'Email cannot be modified',
      }),
    })
    .refine((data) => !('username' in data), {
      message: 'Username is immutable and cannot be updated',
      path: ['username'],
    })
    .refine((data) => !('email' in data), {
      message: 'Email is immutable and cannot be updated',
      path: ['email'],
    }),
});

export const updateAccountSchema = z.object({
  body: z
    .object({
      fullName: z
        .string()
        .min(2, 'Full name must be at least 2 characters')
        .max(50, 'Full name cannot exceed 50 characters')
        .optional(),
      username: z.undefined(),
      email: z.undefined(),
    })
    .refine((data) => !('username' in data), {
      message: 'Username is immutable and cannot be updated',
      path: ['username'],
    })
    .refine((data) => !('email' in data), {
      message: 'Email is immutable and cannot be updated',
      path: ['email'],
    }),
});

export const usernameParamSchema = z.object({
  params: z.object({
    username: z
      .string({ required_error: 'Username parameter is required' })
      .min(3, 'Username must be at least 3 characters')
      .max(20, 'Username cannot exceed 20 characters')
      .regex(/^[a-zA-Z0-9_]+$/, 'Username must only contain letters, numbers, and underscores'),
  }),
});

export const userIdParamSchema = z.object({
  params: z.object({
    id: z
      .string({ required_error: 'User ID parameter is required' })
      .refine((val) => mongoose.Types.ObjectId.isValid(val), {
        message: 'Invalid user ID format. Must be a 24-character hexadecimal ObjectId',
      }),
  }),
});
