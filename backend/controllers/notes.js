import { randomUUID } from "node:crypto";
import { marked } from "marked";
import { unified } from "unified";
import { VFile } from "vfile";
import remarkParse from "remark-parse";
import remarkRetext from "remark-retext";
import retextEnglish from "retext-english";
import retextRepeatedWords from "retext-repeated-words";
import retextSpell from "retext-spell";
import dictionaryEn from "dictionary-en";
import { createNoteSchema, checkGrammarSchema } from "../schemas/notes.js";
import { NoteModel } from "../models/note.js";

const grammarProcessor = unified()
  .use(remarkParse)
  .use(
    remarkRetext,
    unified()
      .use(retextEnglish)
      .use(retextRepeatedWords)
      .use(retextSpell, { dictionary: dictionaryEn })
  );

export async function findGrammarIssues(text) {
  const issues = [];

  const file = new VFile(text);
  const tree = grammarProcessor.parse(file);
  await grammarProcessor.run(tree, file);

  for (const message of file.messages) {
    issues.push({
      type: message.source === "retext-spell" ? "spelling" : "repeated-word",
      rule: message.ruleId,
      message: message.reason,
      position: message.place?.start?.offset ?? null,
      suggestion: Array.isArray(message.expected) ? message.expected[0] : undefined,
    });
  }

  if (text.trim() && /^[a-z]/.test(text.trim())) {
    issues.push({
      type: "capitalization",
      rule: "sentence-case",
      message: "Text should start with a capital letter",
      position: 0,
      suggestion: text.trim()[0].toUpperCase() + text.trim().slice(1),
    });
  }

  for (const match of text.matchAll(/\S {2,}\S/g)) {
    issues.push({
      type: "whitespace",
      rule: "double-space",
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

    const issues = await findGrammarIssues(content);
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
