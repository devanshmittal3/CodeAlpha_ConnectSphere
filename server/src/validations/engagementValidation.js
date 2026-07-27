import { z } from 'zod';
import mongoose from 'mongoose';

const isValidObjectId = (val) => mongoose.Types.ObjectId.isValid(val);

export const createCommentSchema = z.object({
  body: z.object({
    content: z
      .string({ required_error: 'Comment content is required' })
      .trim()
      .min(1, 'Comment content cannot be empty or whitespace only')
      .max(500, 'Comment content cannot exceed 500 characters'),
    parentComment: z
      .string()
      .nullable()
      .optional()
      .refine((val) => !val || isValidObjectId(val), {
        message: 'Invalid parent comment ID format',
      }),
  }),
});

export const updateCommentSchema = z.object({
  body: z.object({
    content: z
      .string({ required_error: 'Comment content is required' })
      .trim()
      .min(1, 'Comment content cannot be empty or whitespace only')
      .max(500, 'Comment content cannot exceed 500 characters'),
  }),
});

export const commentIdParamSchema = z.object({
  params: z.object({
    id: z.string().refine(isValidObjectId, { message: 'Invalid comment ID format' }),
  }),
});

export const postIdParamSchema = z.object({
  params: z.object({
    id: z.string().refine(isValidObjectId, { message: 'Invalid post ID format' }),
  }),
});

export const engagementQuerySchema = z.object({
  query: z.object({
    page: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 1)),
    limit: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 10)),
  }),
});
