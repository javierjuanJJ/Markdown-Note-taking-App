# 001 - POST /notes (Guardar nota)

## Resumen de cambios

- `schemas/notes.js`: esquema Zod `createNoteSchema` (`title` min 3 / max 120, `content` min 10) con `.trim()`.
- `controllers/notes.js`: middleware `validateCreateNote` que usa `safeParse`, responde **400** con detalles si falla y **muta `req.body` con `result.data`**; controlador `createNote` que genera UUID con `crypto.randomUUID()` y delega en el modelo.
- `models/note.js`: capa única de acceso a `notes.json` (`getAll`, `getById`, `save`). Prohibido modificar el archivo fuera de esta capa.
- `routes/notes.js`: `POST /notes` encadenando middleware Zod + controlador.
- `middlewares/cors.js`: CORS configurable (origins, methods, headers) con respuesta `204` a preflight.
- `app.js`: sin funciones `async`, sin `.run()`; usa `corsMiddleware()` y solo llama `app.listen` cuando no hay `NODE_ENV`.

## Decisiones técnicas

| Decisión | Motivo |
|---|---|
| `safeParse` + mutación de `req.body` | Convención del proyecto: los controladores reciben datos ya validados/transformados. |
| `crypto.randomUUID()` nativo | Sin dependencias extra para UUID v4. |
| `createdAt` como ISO string | JSON no soporta `Date`; evita bugs de serialización. |
| `NOTES_PATH` por variable de entorno | Permite tests con archivo temporal sin tocar datos reales. |

## Cómo probar

```bash
curl -X POST http://localhost:3456/notes \
  -H "Content-Type: application/json" \
  -d '{"title": "Mi nota", "content": "# Hola\nContenido de prueba válido."}'
```

## Rollback

### Con Git

```bash
# Ver el commit de la feature
git log --oneline -- backend/

# Revertir solo este commit creando uno nuevo (recomendado)
git revert <hash-commit-001>

# O descartar cambios locales sin crear commit
git checkout <hash-anterior> -- backend/
```

### Con OpenCode

1. Abrir OpenCode en la raíz del proyecto.
2. Pedir: *"Revert the commit that implemented feature 001-post-save-note using git revert"*.
3. Verificar con `git log` que el commit inverso quedó aplicado y que `POST /notes` devuelve 404.
