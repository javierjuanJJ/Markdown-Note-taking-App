# spec.md

## Endpoint
POST /notes/check-grammar (o POST /notes/:id/grammar)

## Propósito
Analiza el texto en Markdown pasado por body o referente a una nota existente, verifica la sintaxis/gramática (usando un linter de texto como `retext`, `nspell` o reglas de expresión regular para gramática/ortografía) y devuelve una lista de posibles sugerencias o errores detectados.

## Descripción
El cliente puede enviar el texto Markdown directamente en el body del request bajo el campo `text`, o referenciar una nota existente por su `:id`. El servidor obtiene el texto a analizar y utiliza `retext` o `nspell` para verificar la gramática y ortografía. Los posibles errores detectados incluyen: ortografía incorrecta, estructuras de oraciones complejas, puntuación faltante, entre otros. Se responde con una lista de objetos que describen cada error/sugerencia encontrado, incluyendo el tipo de error, mensaje descriptivo y la posición dentro del texto.

## Modos de Operación
1. **Modo texto directo:** Enviar `{"text": "...markdown text..."}` en el body.
2. **Modo nota existente:** Enviar `{"noteId": "uuid-..."}` y el servidor leerá la nota de `notes.json` y analizará su contenido.

## Respuesta
Lista de errores detectados:
- `type`: tipo de error (ej. "spelling", "grammar", "punctuation").
- `message`: descripción del error.
- `position`: posición aproximada en el texto (opcional).