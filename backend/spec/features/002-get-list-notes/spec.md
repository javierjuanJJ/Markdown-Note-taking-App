# spec.md

## Endpoint
GET /notes

## Propósito
Devuelve la lista de todas las notas guardadas con paginación (`limit`, `offset`) y opción de filtro por texto de búsqueda (`text`).

## Descripción
El cliente puede solicitar una lista paginada de notas. Los parámetros de query opcionales son:
- `limit`: número máximo de registros a devolver (default: 10).
- `offset`: número de registros a saltar (default: 0).
- `text`: cadena de texto para filtrar notas que contengan ese texto en su título o contenido.

El servidor lee todas las notas desde `notes.json` usando `NoteModel.getAll()`, aplica el filtro de texto si se proporciona, y luego aplica paginación usando `limit` y `offset`. Se responde con un objeto conteniendo la lista de notas y metadatos de paginación (total, page, pages).

## Parámetros de Query
- `limit`: número entero positivo, default 10.
- `offset`: número entero no negativo, default 0.
- `text`: string para búsqueda parcial (case-insensitive).