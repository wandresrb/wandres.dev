# Llena la tabla del palíndromo

Un palíndromo se lee igual al derecho y al revés. La **subsecuencia palíndroma más larga** de una palabra es la mayor cantidad de letras que, sin cambiar su orden y sin que tengan que estar juntas, forman un palíndromo. En `banana` son 5 letras: `anana`. En `bcab` son 3: `bcb`.

Lo que se practica aquí es el orden de la tabla: esta tabla **no** se puede llenar de arriba a la izquierda.

## Lo que hay que escribir

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.

```rust
pub fn tabla(s: &[u8]) -> Vec<Vec<usize>>
```

Devuelve una matriz de `n` por `n`, con `n` igual a la longitud de `s`, que tiene al menos 1 carácter. `t[i][j]`, con `i ≤ j`, es la respuesta para el trozo de la posición `i` a la `j`, ambas incluidas. Las celdas con `i > j` valen 0.

```text
si i = j:               t[i][j] = 1
si s[i] = s[j]:         t[i][j] = 2 + t[i + 1][j − 1]      # si j = i + 1, ese trozo está vacío y vale 0
si no:                  t[i][j] = mayor(t[i + 1][j], t[i][j − 1])
```

Una celda depende de la fila de abajo y de la columna de la izquierda. Decide tú el orden de los bucles a partir de eso. Si lees una celda que aún no calculaste, verás un 0 y el resultado será incorrecto, sin ningún error de ejecución.

## Ejemplos

Para `bcab`:

| `i` \ `j` | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| 0 | 1 | 1 | 1 | 3 |
| 1 | 0 | 1 | 1 | 1 |
| 2 | 0 | 0 | 1 | 1 |
| 3 | 0 | 0 | 0 | 1 |

## Cómo se comprueba

| Operación | Respuesta |
|---|---|
| `largo s` | `t[0][n − 1]` |
| `celda s i j` | `t[i][j]` |

Las palabras solo tienen letras minúsculas y hasta 24 caracteres.

Si falla, vuelve a la sección «Cuando un índice tiene que bajar» del tema.
