import { Router } from "express";
import { createNote, getList, checkGrammar, validateCreateNote } from "../controllers/notes.js";

export const notesRouter = Router();

notesRouter.post("/", validateCreateNote, createNote);
notesRouter.get("/", getList);
notesRouter.post("/check-grammar", checkGrammar);
