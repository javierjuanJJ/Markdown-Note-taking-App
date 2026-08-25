import { readFile, writeFile } from "fs/promises";
import { notesPath } from "../config.js";

export class NoteModel {
  static async getAll() {
    const data = await readFile(notesPath, "utf-8");
    const notes = JSON.parse(data);
    return Array.isArray(notes) ? notes : [];
  }

  static async getById(id) {
    const notes = await NoteModel.getAll();
    return notes.find((note) => note.id === id) || null;
  }

  static async save(note) {
    const notes = await NoteModel.getAll();
    notes.push(note);
    await writeFile(notesPath, JSON.stringify(notes, null, 2));
    return note;
  }
}
