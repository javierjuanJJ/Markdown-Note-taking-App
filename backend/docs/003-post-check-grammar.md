# 003 - POST /notes/check-grammar (Revisión gramatical)

## Resumen de cambios

- `schemas/notes.js`: nuevo esquema `checkGrammarSchema` con `.refine()` para exigir `text` o `noteId` (usa `safeParse`; responde **400** si falta ambos).
- `controllers/notes.js`: controlador `checkGrammar` + helper puro `findGrammarIssues`.
- `routes/notes.js`: registro de `POST /notes/check-grammar`.

## Modos de operación

1. **Texto directo:** `{"text": "texto en markdown a revisar"}`
2. **Nota existente:** `{"noteId": "uuid-de-la-nota"}` — lee el contenido vía `NoteModel.getById`, responde **404** si no existe.

## Reglas implementadas (regex, sin dependencias externas)

| Tipo | Regla |
|---|---|
| `capitalization` | El texto debe iniciar con mayúscula. |
| `repeated-word` | Palabras duplicadas consecutivas (`the the`). |
| `spelling` | Diccionario de errores comunes (`teh`, `recieve`, `seperate`, ...). |
| `whitespace` | Espacios múltiples consecutivos. |

Cada issue incluye `type`, `message`, `position` y `suggestion`.

## Decisiones técnicas

- Se optó por reglas de expresión regular (permitido por la spec) en lugar de `nspell`/`retext` para evitar dependencias con diccionarios pesados; la función `findGrammarIssues` es pura y fácil de reemplazar por otro motor.
- La mutación de `req.body = result.data` sigue la convención Zod del proyecto.

## Cómo probar

```bash
curl -X POST http://localhost:3456/notes/check-grammar \
  -H "Content-Type: application/json" \
  -d '{"text": "teh  cat recieve food."}'
```

## Rollback

### Con Git

```bash
git log --oneline -- backend/controllers/notes.js
git revert <hash-commit-003>
```

Si el revert entra en conflicto (porque features posteriores tocaron las mismas líneas), resolver manualmente los archivos señalados por git y hacer `git commit` para cerrar el revert.

### Con OpenCode

1. Abrir OpenCode en la raíz del proyecto.
2. Pedir: *"Show me the diff of the commit that implemented feature 003-post-check-grammar"* para revisar qué se revirtió.
3. Luego pedir: *"git revert <hash>"*.
4. Confirmar que `POST /notes/check-grammar` responde 404 tras el revert.
