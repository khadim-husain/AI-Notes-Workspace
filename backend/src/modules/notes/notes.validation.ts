import { z } from 'zod';
import { NoteStatus, NoteVisibility } from '@prisma/client';

export const createNoteSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  content: z.string().default(''),
  categoryId: z.string().uuid().optional(),
  tags: z.array(z.string()).optional(),
  status: z.nativeEnum(NoteStatus).optional(),
  visibility: z.nativeEnum(NoteVisibility).optional(),
  isFavorited: z.boolean().optional(),
  isPinned: z.boolean().optional(),
  parentNoteId: z.string().uuid().optional(),
  coverImage: z.string().url().optional(),
});

export const updateNoteSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  content: z.string().optional(),
  categoryId: z.string().uuid().optional().nullable(),
  tags: z.array(z.string()).optional(),
  status: z.nativeEnum(NoteStatus).optional(),
  visibility: z.nativeEnum(NoteVisibility).optional(),
  isFavorited: z.boolean().optional(),
  isPinned: z.boolean().optional(),
  isArchived: z.boolean().optional(),
  coverImage: z.string().url().optional().nullable(),
});

export const noteIdSchema = z.object({
  id: z.string().uuid('Invalid note ID'),
});

export const shareNoteSchema = z.object({
  isPublic: z.boolean().optional(),
  canEdit: z.boolean().optional(),
  expiresAt: z.string().datetime().optional().nullable(),
  password: z.string().min(4).optional().nullable(),
});

export type CreateNoteDto = z.infer<typeof createNoteSchema>;
export type UpdateNoteDto = z.infer<typeof updateNoteSchema>;
export type ShareNoteDto = z.infer<typeof shareNoteSchema>;
