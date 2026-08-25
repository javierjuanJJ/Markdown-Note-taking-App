import { z } from "zod";

export const createNoteSchema = z.object({
  title: z
    .string({ required_error: "title is required" })
    .trim()
    .min(3, "title must be at least 3 characters")
    .max(120, "title must be at most 120 characters"),
  content: z
    .string({ required_error: "content is required" })
    .min(10, "content must be at least 10 characters"),
});

export const noteSchema = z.object({
  id: z.string().uuid(),
  title: createNoteSchema.shape.title,
  content: createNoteSchema.shape.content,
  createdAt: z.string().datetime(),
});

export const notePartialSchema = noteSchema.partial();

export const checkGrammarSchema = z
  .object({
    text: z.string().optional(),
    noteId: z.string().uuid().optional(),
  })
  .refine((data) => data.text || data.noteId, {
    message: "Either 'text' or 'noteId' must be provided",
  });
