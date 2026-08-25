# plan.md

## Plan de Ejecución
1. Importar Zod esquema de validación desde `../schemas/notes.js`.
2. Importar `NoteModel` desde `../../models/note.js`.
3. Importar `crypto` node module para generar UUID.
4. Definir el manejador de ruta que recibe `req.body` con `title` y `content`.
5. Ejecutar `zod.safeParse()` sobre los datos entrantes.
6. Si falla la validación, responder con status 400 y el mensaje de error de Zod.
7. Si pasa la validación, generar `id` con `crypto.randomUUID()`.
8. Formatear la nota con `createdAt` timestamp.
9. Invocar `NoteModel.save(note)` para persistir en `notes.json`.
10. Responder con status 201 y el nota guardado en JSON.

## Tareas
- [x] Definir esquema Zod en `schemas/notes.js`.
- [x] Implementar `NoteModel` en `models/note.js`.
- [x] Crear la ruta POST `/notes` en `routes/notes.js`.
- [x] Probar envío de nota válida y inválida.