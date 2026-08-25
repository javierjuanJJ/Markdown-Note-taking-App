import { Router } from "express";
import { createNote, getList, validateCreateNote } from "../controllers/notes.js";

export const notesRouter = Router();

notesRouter.post("/", validateCreateNote, createNote);
notesRouter.get("/", getList);
