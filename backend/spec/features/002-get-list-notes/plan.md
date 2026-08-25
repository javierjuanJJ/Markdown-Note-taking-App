# plan.md

## Plan de Ejecución
1. Importar `NoteModel` desde `../../models/note.js`.
2. Extraer query params: `limit`, `offset`, `text` de `req.query`.
3. Establecer valores default: limit = 10, offset = 0.
4. Invocar `NoteModel.getAll()` para obtener todas las notas guardadas.
5. Aplicar filtro de texto: si `text` está presente, filtrar notas donde title o content contengan el texto (case-insensitive).
6. Aplicar paginación: saltar `offset` registros y tomar solo `limit` registros.
7. Calcular total de notas y páginas totales.
8. Responder con status 200 y objeto JSON `{ notes: [...], total: N, page: 1, pages: M }`.

## Tareas
- [x] Implementar `NoteModel.getAll()` en `models/note.js`.
- [x] Agregar parámetros de query con paginación y filtro en `routes/notes.js`.
- [x] Probar listado con y sin filtros y paginación.