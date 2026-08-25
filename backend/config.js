import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const notesPath = process.env.NOTES_PATH || path.join(__dirname, "notes.json");

export default function config() {
  return {
    port: process.env.PORT || 3456,
    env: process.env.NODE_ENV || "development",
  };
}
