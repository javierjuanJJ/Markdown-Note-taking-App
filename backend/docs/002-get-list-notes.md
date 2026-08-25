# 002 - GET /notes (Listado con paginación y filtro)

## Resumen de cambios

- `controllers/notes.js`: nuevo controlador `getList`.
- `routes/notes.js`: registro de `GET /notes`.

## Comportamiento

Query params opcionales:

| Param | Default | Descripción |
|---|---|---|
| `limit` | `10` | Máximo de notas a devolver. |
| `offset` | `0` | Cantidad de notas a saltar. |
| `text` | *(vacío)* | Filtro case-insensitive sobre `title` y `content`. |

Respuesta:

```json
{
  "notes": [{ "id": "...", "title": "...", "content": "...", "createdAt": "..." }],
  "total": 42,
  "page": 1,
  "pages": 5,
  "limit": 10,
  "offset": 0
}
```

## Decisiones técnicas

- El filtrado se aplica **antes** de la paginación para que `total` y `pages` reflejen el resultado filtrado.
- Se devuelven `limit` y `offset` efectivos en la respuesta para facilitar la paginación desde el cliente.
- Lectura siempre vía `NoteModel.getAll()` (capa única de datos).

## Cómo probar

```bash
curl "http://localhost:3456/notes?limit=5&offset=0&text=markdown"
```

## Rollback

### Con Git

```bash
# Localizar el commit de la feature
git log --oneline -- backend/controllers/notes.js

# Revertir creando un commit inverso (recomendado)
git revert <hash-commit-002>

# O restaurar los archivos al estado anterior sin commit
git checkout <hash-anterior> -- backend/controllers/notes.js backend/routes/notes.js
```

### Con OpenCode

1. Abrir OpenCode en la raíz del proyecto.
2. Pedir: *"Revert the commit that implemented feature 002-get-list-notes using git revert"*.
3. Confirmar que `GET /notes` responde 404 tras el revert.
