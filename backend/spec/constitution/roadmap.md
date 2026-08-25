# Roadmap

Las 4 features principales asociadas al negocio en su orden de ejecución:

1. **001-post-save-note** - POST /notes
   - Recibir una nota en formato Markdown, validarla con Zod y guardarla en notes.json con un UUID único.

2. **002-get-list-notes** - GET /notes
   - Devolver la lista de todas las notas guardadas con paginación (limit, offset) y opción de filtro por texto de búsqueda.

3. **003-post-check-grammar** - POST /notes/check-grammar
   - Analizar el texto en Markdown pasado por body, verificar la sintaxis/gramática y devolver sugerencias o errores detectados.

4. **004-get-render-html** - GET /notes/:id/html
   - Leer la nota guardada mediante su ID, parsear el contenido de Markdown a HTML y devolver el HTML resultante.