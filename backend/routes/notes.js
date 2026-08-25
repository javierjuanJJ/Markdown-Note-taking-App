import { Router } from "express";
import { createNote, validateCreateNote } from "../controllers/notes.js";

export const notesRouter = Router();

notesRouter.post("/", validateCreateNote, createNote);
