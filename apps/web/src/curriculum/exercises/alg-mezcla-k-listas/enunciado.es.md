# Mezcla paso a paso

Una base de datos compacta varios archivos ordenados en uno. Cada archivo puede tener millones de valores, así que en memoria solo debe haber la cabeza de cada uno. Vas a escribir la mezcla del tema y a mostrar qué hay en el heap después de cada paso.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`Mezcla::nueva(listas: Vec<Vec<i32>>) -> Mezcla`** recibe `k` listas ordenadas de menor a mayor. Algunas pueden estar vacías. Mete en el heap solo la cabeza de cada lista no vacía.

**`paso(&mut self) -> Option<i32>`** saca el menor del heap, mete el siguiente valor de su misma lista si queda alguno y devuelve el valor. Con el heap vacío devuelve `None`.

**`cabezas(&self) -> Vec<i32>`** devuelve los valores que hay ahora en el heap, de menor a mayor.

Puedes usar `std::collections::BinaryHeap` con `std::cmp::Reverse`. Guarda `(valor, lista, posición)`: así sabes de qué lista salió cada uno, y los empates se resuelven solos, por lista.

## Ejemplos

Con las listas `[1, 4, 9]`, `[2, 3]`, `[]` y `[5, 6, 7, 8]`:

| Operación | Respuesta |
|---|---|
| `cabezas` | `1 2 5` |
| `paso` | `1` |
| `cabezas` | `2 4 5` |
| `paso` | `2` |
| `paso` | `3` |
| `cabezas` | `4 5` |

Al seguir, los pasos dan `4 5 6 7 8 9` y después `-`.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

La lectura de `cabezas` delata a quien mete todos los valores en el heap: debe haber como mucho una cabeza por lista.

Si falla, vuelve a la sección «Mezclar k listas ordenadas» del tema.
