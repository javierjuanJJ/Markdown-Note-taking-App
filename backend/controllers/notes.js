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

export async function getList(req, res) {
  try {
    const limit = Number.parseInt(req.query.limit, 10) || 10;
    const offset = Number.parseInt(req.query.offset, 10) || 0;
    const text = req.query.text || "";

    const allNotes = await NoteModel.getAll();

    let filteredNotes = allNotes;
    if (text) {
      const searchLower = text.toLowerCase();
      filteredNotes = allNotes.filter(
        (note) =>
          note.title.toLowerCase().includes(searchLower) ||
          note.content.toLowerCase().includes(searchLower)
      );
    }

    const total = filteredNotes.length;
    const pages = Math.ceil(total / limit);
    const page = Math.floor(offset / limit) + 1;
    const notes = filteredNotes.slice(offset, offset + limit);

    return res.json({ notes, total, page, pages, limit, offset });
  } catch (error) {
    return res.status(500).json({ error: "Internal server error" });
  }
}
