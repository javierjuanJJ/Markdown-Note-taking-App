# spec.md

## Endpoint
GET /notes/:id/html (o POST /notes/render)

## Propósito
Lee la nota guardada mediante su ID, parsea el contenido de Markdown a HTML (usando `marked`) y devuelve el HTML resultante listo para ser renderizado por el cliente frontend.

## Descripción
El cliente solicita la conversión de una nota específica a HTML proporcionando el ID de la nota. El servidor lee la nota desde `notes.json` usando `NoteModel.getById(id)`. Si la nota existe, se toma el campo `content` (en Markdown) y se pasa por el parser `marked` para convertirlo a HTML seguro. Se respeta la sintaxis Markdown estándar incluyendo encabezados, negrita, cursivas, listas, enlaces, etc. Si la nota no existe, se responde con status 404. El HTML resultante se envía en el campo `html` del cuerpo de la respuesta, junto con metadatos como el `title` de la nota y la fecha de creación.

## Respuesta Exitosa
```json
{
  "id": "uuid-...",
  "title": "Título de la nota",
  "html": "<p>Contenido convertido a HTML...</p>",
  "createdAt": "2024-01-15T10:30:00.000Z"
}
```

## Códigos de Error
- 404: Nota no encontrada.
- 500: Error interno al procesar el Markdown.