# Un tokenizador que no copia

Antes de entender un programa, un compilador lo corta en **tokens**: las piezas mínimas con sentido, como `total`, `>=` o `(`. Un buscador hace lo mismo con un documento antes de indexarlo. Esa primera pasada recorre todo el texto, así que conviene que no copie nada: cada token puede ser un trozo `&str` del texto original.

Vas a escribir ese tokenizador en `src/lib.rs`.

## Qué es un token aquí

Los espacios, tabuladores y saltos de línea separan tokens y no son tokens. Después de saltarlos, el token que sigue es uno de estos, en este orden:

1. **Un operador de dos símbolos:** `==`, `!=`, `<=`, `>=` o `->`.
2. **Una palabra:** una o más letras, dígitos o `_` seguidos, como `total`, `y2`, `año` o `2026`.
3. **Cualquier otro carácter, solo:** `=`, `(`, `;`, `¿` o `—`.

## Lo que hay que escribir

**`siguiente_token(texto: &str) -> (&str, &str)`** salta los espacios del principio y devuelve dos trozos de `texto`: el token y lo que queda justo después de él, sin recortar. Si no queda ningún token, devuelve `("", "")`.

**`tokens(texto: &str) -> Vec<&str>`** devuelve todos los tokens de `texto`, en orden. Puedes escribirla llamando a `siguiente_token` hasta que no quede nada.

`todo!()` es un hueco que compila pero se cae si se ejecuta: reemplázalo por tu código.

## Ejemplos

| Llamada | Resultado |
|---|---|
| `tokens("x = 3 + y2")` | `["x", "=", "3", "+", "y2"]` |
| `tokens("f(a,b)")` | `["f", "(", "a", ",", "b", ")"]` |
| `tokens("si n >= 10 -> fin")` | `["si", "n", ">=", "10", "->", "fin"]` |
| `tokens("x=-1")` | `["x", "=", "-", "1"]` |
| `tokens("¿año == 2026?")` | `["¿", "año", "==", "2026", "?"]` |
| `tokens(" \t\n ")` | `[]` |
| `siguiente_token("  sea x")` | `("sea", " x")` |
| `siguiente_token("<=1")` | `("<=", "1")` |
| `siguiente_token("   ")` | `("", "")` |

## Herramientas que todavía no viste

- **Una tupla** junta dos valores: `return (token, resto);` devuelve los dos, y `let (token, resto) = siguiente_token(t);` los separa en dos variables.
- **`Vec<&str>`** es una lista que crece: `let mut lista = Vec::new();` la crea vacía y `lista.push(token);` agrega al final. Las colecciones se ven a fondo en la unidad 7.
- `letra.is_whitespace()` dice si es un espacio, un tabulador o un salto de línea; `letra.is_alphanumeric()`, si es una letra o un dígito, con tilde o sin ella.
- `texto.starts_with("->")` dice si el texto empieza así.
- `letra.len_utf8()` dice cuántos bytes ocupa la letra.

## Casos que suelen fallar

- `¿`, `ñ` y `—` ocupan más de un byte. Un token de un símbolo no es `&resto[..1]`: se cae en mitad de la letra. Mide con `len_utf8()` o toma la posición de `char_indices()`.
- El resto es todo lo que sigue al token, con sus espacios. Recortarlo cambia lo que devuelve `siguiente_token`.
- `<` y `=` juntos son un solo token, `<=`; separados por un espacio, son dos. Mira primero si hay un operador de dos.

## Cómo se comprueba

La app corre 14 tests de `tests/public.rs`. Además de comparar los tokens, dos tests comprueban que cada token apunta dentro del texto original y en orden, y uno corre sobre un texto de 26 000 bytes.

Si falla, vuelve a la clase «Trozos de un texto», al paso de los bytes.
