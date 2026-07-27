import { z } from 'zod';
import mongoose from 'mongoose';

export const createPostSchema = z.object({
  body: z.object({
    content: z
      .string({ required_error: 'Post content is required' })
      .min(1, 'Post content cannot be empty')
      .max(280, 'Post content cannot exceed 280 characters'),
    image: z.string().optional(),
    visibility: z.enum(['public', 'followers', 'private']).optional(),
  }),
});

export const updatePostSchema = z.object({
  body: z
    .object({
      content: z
        .string()
        .min(1, 'Post content cannot be empty')
        .max(280, 'Post content cannot exceed 280 characters')
        .optional(),
      image: z.string().optional(),
      visibility: z.enum(['public', 'followers', 'private']).optional(),
    })
    .refine((data) => data.content !== undefined || data.image !== undefined || data.visibility !== undefined, {
      message: 'At least one field (content, image, or visibility) must be provided for update',
    }),
});

export const postIdParamSchema = z.object({
  params: z.object({
    id: z
      .string({ required_error: 'Post ID parameter is required' })
      .refine((val) => mongoose.Types.ObjectId.isValid(val), {
        message: 'Invalid post ID format. Must be a 24-character hexadecimal ObjectId',
      }),
  }),
});

export const feedQuerySchema = z.object({
  query: z.object({
    page: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 1))
      .refine((val) => !isNaN(val) && val >= 1, { message: 'Page must be a positive integer' }),
    limit: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 10))
      .refine((val) => !isNaN(val) && val >= 1 && val <= 50, { message: 'Limit must be between 1 and 50' }),
  }),
});
