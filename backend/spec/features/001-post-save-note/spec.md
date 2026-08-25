# spec.md

## Endpoint
POST /notes

## Propósito
Recibir una nota en formato Markdown, validarla con Zod (mínimo de caracteres, título, contenido) y guardarla en el archivo `notes.json` asignándole un `UUID` único generado con `crypto.randomUUID()`.

## Descripción
El cliente envía un cuerpo JSON con los campos `title` y `content` (ambos en formato Markdown). El servidor valida los datos usando el esquema Zod definido en `schemas/notes.js`. Si la validación es exitosa, se genera un UUID único con `crypto.randomUUID()`, se asigna una fecha de creación y se guarda la nota en `notes.json` mediante el modelo `NoteModel`. Se responde con el objeto nota creado incluyendo su ID generado.

## Validaciones Zod
- `title`: string, obligatorio, mínimo 3 caracteres.
- `content`: string, obligatorio, mínimo 10 caracteres.