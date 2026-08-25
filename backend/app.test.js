import assert from "node:assert";
import { after, before, describe, it } from "node:test";
import app from "./app.js";

const PORT = 3456;
const BASE_URL = `http://localhost:${PORT}`;

let server;
let createdNoteId;

function request(path, options = {}) {
  return fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
}

describe("Markdown Note-taking App API", () => {
  before(() => {
    server = app.listen(PORT);
  });

  after(() => {
    server.close();
  });

  describe("POST /notes", () => {
    it("debe crear una nota con datos válidos", async () => {
      const response = await request("/notes", {
        method: "POST",
        body: JSON.stringify({
          title: "Mi primera nota",
          content: "# Hola Mundo\nEsta es mi primera nota en markdown.",
        }),
      });

      const body = await response.json();

      assert.strictEqual(response.status, 201);
      assert.strictEqual(body.title, "Mi primera nota");
      assert.ok(body.id);
      assert.ok(body.createdAt);

      createdNoteId = body.id;
    });

    it("debe rechazar una nota con título demasiado corto", async () => {
      const response = await request("/notes", {
        method: "POST",
        body: JSON.stringify({ title: "Hi", content: "Contenido suficientemente largo." }),
      });
      const body = await response.json();

      assert.strictEqual(response.status, 400);
      assert.strictEqual(body.error, "Validation failed");
      assert.ok(Array.isArray(body.details));
    });

    it("debe rechazar una nota sin contenido", async () => {
      const response = await request("/notes", {
        method: "POST",
        body: JSON.stringify({ title: "Solo título" }),
      });

      assert.strictEqual(response.status, 400);
    });
  });

  describe("GET /notes", () => {
    it("debe listar notas con paginación", async () => {
      const response = await request("/notes?limit=5&offset=0");
      const body = await response.json();

      assert.strictEqual(response.status, 200);
      assert.ok(Array.isArray(body.notes));
      assert.ok(body.total >= 1);
      assert.ok(body.pages >= 1);
      assert.strictEqual(body.limit, 5);
    });

    it("debe filtrar notas por texto de búsqueda", async () => {
      const response = await request("/notes?text=markdown");
      const body = await response.json();

      assert.strictEqual(response.status, 200);
      assert.ok(body.notes.every(
        (note) =>
          note.title.toLowerCase().includes("markdown") ||
          note.content.toLowerCase().includes("markdown")
      ));
    });

    it("debe devolver lista vacía cuando el filtro no coincide", async () => {
      const response = await request("/notes?text=zzz-no-existe-zzz");
      const body = await response.json();

      assert.strictEqual(response.status, 200);
      assert.strictEqual(body.total, 0);
      assert.deepStrictEqual(body.notes, []);
    });
  });

  describe("POST /notes/check-grammar", () => {
    it("debe detectar errores en texto directo", async () => {
      const response = await request("/notes/check-grammar", {
        method: "POST",
        body: JSON.stringify({ text: "teh cat recieve food." }),
      });
      const body = await response.json();

      assert.strictEqual(response.status, 200);
      assert.ok(Array.isArray(body.issues));
      const types = body.issues.map((issue) => issue.type);
      assert.ok(types.includes("spelling"));
    });

    it("debe analizar una nota existente por noteId", async () => {
      const response = await request("/notes/check-grammar", {
        method: "POST",
        body: JSON.stringify({ noteId: createdNoteId }),
      });
      const body = await response.json();

      assert.strictEqual(response.status, 200);
      assert.ok(Array.isArray(body.issues));
    });

    it("debe devolver 400 si no se envía text ni noteId", async () => {
      const response = await request("/notes/check-grammar", {
        method: "POST",
        body: JSON.stringify({}),
      });

      assert.strictEqual(response.status, 400);
    });

    it("debe devolver 404 si la nota no existe", async () => {
      const fakeUuid = "00000000-0000-4000-8000-000000000000";
      const response = await request("/notes/check-grammar", {
        method: "POST",
        body: JSON.stringify({ noteId: fakeUuid }),
      });

      assert.strictEqual(response.status, 404);
    });
  });

  describe("GET /notes/:id/html", () => {
    it("debe renderizar una nota existente a HTML", async () => {
      const response = await request(`/notes/${createdNoteId}/html`);
      const body = await response.json();

      assert.strictEqual(response.status, 200);
      assert.ok(body.html.includes("<h1>"));
      assert.strictEqual(body.title, "Mi primera nota");
    });

    it("debe devolver 404 para una nota inexistente", async () => {
      const response = await request("/notes/id-inexistente/html");

      assert.strictEqual(response.status, 404);
    });
  });

  describe("GET /_health", () => {
    it("debe responder con status ok", async () => {
      const response = await request("/_health");
      const body = await response.json();

      assert.strictEqual(response.status, 200);
      assert.strictEqual(body.status, "ok");
    });
  });
});
