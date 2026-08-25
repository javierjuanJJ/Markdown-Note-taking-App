# plan.md

## Plan de Ejecución
1. Importar `NoteModel` desde `../../models/note.js`.
2. Importar utilidades de `retext` o `nspell` para análisis gramatical.
3. Extraer `text` del body o `noteId` de los parámetros.
4. Si viene `noteId`, invocar `NoteModel.getById(noteId)` para obtener el contenido.
5. Si no viene `text`, responder con status 400 indicando que se requiere `text` o `noteId`.
6. Ejecutar el analizador gramatical sobre el texto obtenido.
7. Formatear los resultados en una lista de errores/sugerencias.
8. Responder con status 200 y el array de problemas detectados.

## Tareas
- [x] Configurar retext/nspell para análisis gramatical.
- [x] Implementar endpoint POST /notes/check-grammar en routes/notes.js.
- [x] Probar ambos modos (texto directo y referencia a nota).