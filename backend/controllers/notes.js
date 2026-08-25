import { randomUUID } from "node:crypto";
import { marked } from "marked";
import { createNoteSchema, checkGrammarSchema } from "../schemas/notes.js";
import { NoteModel } from "../models/note.js";

const COMMON_MISSPELLINGS = new Map([
  ["teh", "the"],
  ["recieve", "receive"],
  ["seperate", "separate"],
  ["occured", "occurred"],
  ["definately", "definitely"],
  ["untill", "until"],
  ["wich", "which"],
  ["becuase", "because"],
  ["accomodate", "accommodate"],
  ["existance", "existence"],
]);

function findGrammarIssues(text) {
  const issues = [];

  if (text.trim() && /^[a-z]/.test(text.trim())) {
    issues.push({
      type: "capitalization",
      message: "Text should start with a capital letter",
      position: 0,
      suggestion: text.trim()[0].toUpperCase() + text.trim().slice(1),
    });
  }

  for (const match of text.matchAll(/\b(\w+)\s+\1\b/gi)) {
    issues.push({
      type: "repeated-word",
      message: `Repeated word: "${match[1]}"`,
      position: match.index,
      suggestion: match[1],
    });
  }

  for (const [misspelling, correction] of COMMON_MISSPELLINGS) {
    const regex = new RegExp(`\\b${misspelling}\\b`, "gi");
    for (const match of text.matchAll(regex)) {
      issues.push({
        type: "spelling",
        message: `Possible misspelling: "${match[0]}"`,
        position: match.index,
        suggestion: correction,
      });
    }
  }

  const doubleSpace = /\S {2,}\S/g;
  for (const match of text.matchAll(doubleSpace)) {
    issues.push({
      type: "whitespace",
      message: "Multiple consecutive spaces detected",
      position: match.index,
      suggestion: match[0].replace(/ {2,}/g, " "),
    });
  }

  return issues;
}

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

export async function checkGrammar(req, res) {
  const result = checkGrammarSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      error: "Validation failed",
      details: result.error.errors,
    });
  }

  req.body = result.data;

  try {
    let content = req.body.text;

    if (req.body.noteId) {
      const note = await NoteModel.getById(req.body.noteId);
      if (!note) {
        return res.status(404).json({ error: "Note not found" });
      }
      content = note.content;
    }

    const issues = findGrammarIssues(content);
    return res.json({ text: content, issuesCount: issues.length, issues });
  } catch (error) {
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function renderNoteHtml(req, res) {
  const { id } = req.params;

  try {
    const note = await NoteModel.getById(id);

    if (!note) {
      return res.status(404).json({ error: "Note not found" });
    }

    const html = marked.parse(note.content);

    return res.json({
      id: note.id,
      title: note.title,
      html,
      createdAt: note.createdAt,
    });
  } catch (error) {
    return res.status(500).json({ error: "Error rendering markdown" });
  }
}
