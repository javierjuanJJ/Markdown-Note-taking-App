# 004 - GET /notes/:id/html (Render Markdown a HTML)

## Resumen de cambios

- `controllers/notes.js`: controlador `renderNoteHtml` con `marked.parse()` estático.
- `routes/notes.js`: registro de `GET /notes/:id/html`.
- `app.test.js`: suite completa de integración con `node:test` + `node:assert`, hooks `before`/`after` que levantan y cierran el servidor, y uso de `fetch` nativo contra `http://localhost:3456`.
- `package.json`: scripts `start` y `test` (`NODE_ENV=test NOTES_PATH=./notes.test.json node --test`).
- `backend/.gitignore`: ignora `node_modules/` y el archivo temporal de tests.

## Comportamiento

- Lee la nota vía `NoteModel.getById(id)`.
- **404** si la nota no existe; **500** si `marked` falla al parsear.
- Respuesta exitosa: `{ id, title, html, createdAt }`.

## Decisiones técnicas

- Import estático de `{ marked }` en lugar de `await import()` dinámico dentro del handler (el código anterior hacía un import por request).
- Los tests usan un archivo temporal (`notes.test.json`) mediante `NOTES_PATH` para no contaminar los datos reales, y definen `NODE_ENV=test` para evitar el doble `app.listen`.
- Tests asíncronos con `await fetch(...)` (la versión previa usaba callbacks sin esperar, lo que daba falsos positivos).

## Cómo probar

```bash
curl http://localhost:3456/notes/<uuid>/html
```

## Rollback

### Con Git

```bash
git log --oneline -- backend/app.test.js
git revert <hash-commit-004>
```

### Con OpenCode

1. Abrir OpenCode en la raíz del proyecto.
2. Pedir: *"Revert the commit that implemented feature 004-get-render-html using git revert"*.
3. Confirmar que `GET /notes/:id/html` responde 404 tras el revert.

## Rollback global (volver al estado inicial)

```bash
# Volver al primer commit dejando solo la especificación
git reset --hard 1237e48

# Con OpenCode: pedir "reset hard to the spec-only initial commit" revisando antes con git log
```
