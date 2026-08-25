import { randomUUID } from "node:crypto";
import { createNoteSchema } from "../schemas/notes.js";
import { NoteModel } from "../models/note.js";

export function validateCreateNote(req, res, next) {
  const result = createNoteSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      error: "Validation failed",
      details: result.error.errors,
    });
  }

  req.body = result.data;
  next();
}

export async function createNote(req, res) {
  try {
    const note = {
      id: randomUUID(),
      title: req.body.title,
      content: req.body.content,
      createdAt: new Date().toISOString(),
    };

    const saved = await NoteModel.save(note);
    return res.status(201).json(saved);
  } catch (error) {
    return res.status(500).json({ error: "Internal server error" });
  }
}
