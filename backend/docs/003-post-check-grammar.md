# 003 - POST /notes/check-grammar (Revisión gramatical)

## Resumen de cambios

- `schemas/notes.js`: nuevo esquema `checkGrammarSchema` con `.refine()` para exigir `text` o `noteId` (usa `safeParse`; responde **400** si falta ambos).
- `controllers/notes.js`: controlador `checkGrammar` + `findGrammarIssues` basado en el ecosistema **unified/retext**.
- `routes/notes.js`: registro de `POST /notes/check-grammar`.
- Dependencias nuevas: `unified`, `remark-parse`, `remark-retext`, `retext-english`, `retext-repeated-words`, `retext-spell`, `dictionary-en`.

## Modos de operación

1. **Texto directo:** `{"text": "texto en markdown a revisar"}`
2. **Nota existente:** `{"noteId": "uuid-de-la-nota"}` — lee el contenido vía `NoteModel.getById`, responde **404** si no existe.

## Motor gramatical (unified + retext)

Pipeline: `remarkParse` → `remarkRetext`(con `retext-english` + `retext-repeated-words` + `retext-spell` con diccionario inglés de `dictionary-en`).

| Tipo | Origen |
|---|---|
| `spelling` | `retext-spell`: palabra desconocida con sugerencias del diccionario (`teh` → `the`). |
| `repeated-word` | `retext-repeated-words`: palabras duplicadas consecutivas (`the the`). |
| `capitalization` | Regla extra regex: el texto debe iniciar con mayúscula. |
| `whitespace` | Regla extra regex: espacios múltiples consecutivos. |

Cada issue incluye `type`, `rule`, `message`, `position` (offset exacto) y `suggestion`.

## Decisiones técnicas

- Se usa `processor.parse()` + `processor.run()` sobre un `VFile` en lugar de `process()` porque el pipeline es solo de análisis (linting) y no necesita compiler/stringify.
- El diccionario de `dictionary-en` v5+ se exporta como objeto `{aff, dic}` listo para pasar a `retext-spell` (no requiere callback ni promisify).
- La ventaja sobre la implementación previa con regex propio: detección real de ortografía contra un diccionario completo con sugerencias, sin lista manual de errores comunes y sin falsos positivos.
- Los issues se obtienen de `file.messages` (VFileMessage), que trae posición exacta por offset.

## Cómo probar

```bash
curl -X POST http://localhost:3456/notes/check-grammar \
  -H "Content-Type: application/json" \
  -d '{"text": "teh cat the the recieve food."}'
```

## Rollback

### Con Git

```bash
git log --oneline -- backend/controllers/notes.js

# Revertir el refactor del motor gramatical (crea un commit inverso)
git revert <hash-commit-refactor-retext>

# Revertir también la feature original si hace falta
git revert <hash-commit-003>
```

Si el revert entra en conflicto (porque features posteriores tocaron las mismas líneas), resolver los archivos señalados por git y cerrar con `git commit`.

### Con OpenCode

1. Abrir OpenCode en la raíz del proyecto.
2. Pedir: *"Show me the diff of the commits that implemented and refactored feature 003-post-check-grammar"*.
3. Pedir: *"git revert <hash>"* para cada uno (en orden inverso).
4. Confirmar que `POST /notes/check-grammar` responde 404 tras el revert y que `package.json` ya no incluye las dependencias retext/unified (instalar de nuevo con `npm install` si git no restauró el lockfile).
