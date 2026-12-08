# Un bucle que cuenta

`src/lib.rs` tiene la función `vocales`, que recibe un texto en minúsculas y devuelve cuántas vocales tiene. Por ahora devuelve siempre 0.

Cuentan como vocales `a`, `e`, `i`, `o` y `u`, también con tilde (`á`, `é`, `í`, `ó`, `ú`), y la `ü` de «pingüino».

Escribe su cuerpo con un `for` que recorra `texto.chars()` y un `match` que decida si cada carácter es una vocal.

| Llamada | Resultado |
|---|---|
| `vocales("rust")` | 1 |
| `vocales("canción")` | 3 |
| `vocales("murciélago")` | 5 |
| `vocales("pingüino")` | 4 |
| `vocales("")` | 0 |

Guarda. La app compila y corre los tests de `tests/public.rs`. Si todo da 0, vuelve al paso «for repite una vez por cada elemento» de la clase.
