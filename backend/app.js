import express from "express";
import corsMiddleware from "./middlewares/cors.js";
import { notesRouter } from "./routes/notes.js";
import config from "./config.js";

const app = express();

app.use(express.json());
app.use(corsMiddleware());
app.use("/notes", notesRouter);

app.get("/_health", (req, res) => {
  res.json({ status: "ok" });
});

if (!process.env.NODE_ENV) {
  const { port } = config();
  app.listen(port, () => {
    console.log(`Markdown Note-taking App listening on port ${port}`);
  });
}

export default app;
