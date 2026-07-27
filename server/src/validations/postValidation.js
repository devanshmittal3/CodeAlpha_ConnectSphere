import { z } from 'zod';

/**
 * Zod validation schema placeholders for Phase 4/5 post and comment creation.
 */
export const createPostSchema = z.object({
  body: z.object({
    // TODO: Phase 4 - Add content and mediaUrls validation rules
  }),
});

export const createCommentSchema = z.object({
  body: z.object({
    // TODO: Phase 5 - Add comment content rules
  }),
});
