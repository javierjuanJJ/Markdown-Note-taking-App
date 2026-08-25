# plan.md

## Plan de Ejecución
1. Importar `NoteModel` desde `../../models/note.js`.
2. Importar `marked` para conversión de Markdown a HTML.
3. Extraer `id` de `req.params`.
4. Invocar `NoteModel.getById(id)` para obtener la nota.
5. Si la nota no existe, responder con status 404 y mensaje "Nota no encontrada".
6. Si la nota existe, tomar el campo `content` (Markdown).
7. Ejecutar `marked(content)` para convertir a HTML.
8. Manejar posibles errores de la librería `marked` y responder con status 500 si falla.
9. Responder con status 200 y objeto JSON con `id`, `title`, `html` y `createdAt`.

## Tareas
- [x] Integrar marked para conversión Markdown→HTML.
- [x] Implementar endpoint GET /notes/:id/html en routes/notes.js.
- [x] Probar conversión con diferentes sintaxis Markdown y caso 404.