# Cuenta en orden de llegada

Un sistema de alertas recibe códigos de error y quiere mostrarlos en el orden en que aparecieron por primera vez, cada uno con sus veces. Los códigos llegan por millones, así que no vale buscar cada uno en una lista.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`contar(a: &[i64]) -> Vec<(i64, u64)>`** devuelve cada valor distinto con sus veces, en el orden de su primera aparición.

**`sin_repetidos(a: &[i64]) -> Vec<i64>`** devuelve cada valor una vez, en el orden de su primera aparición.

Usa `std::collections::HashMap` o `HashSet` y lleva el orden en un `Vec` aparte, como en el tema. No uses `contains` sobre un `Vec` dentro del bucle: la prueba no mide tiempo, pero es el error que este ejercicio entrena.

## Ejemplos

| `a` | `contar` | `sin_repetidos` |
|---|---|---|
| `7 2 7 5 2 7 9 5 7` | `7:4 2:2 5:2 9:1` | `7 2 5 9` |
| `3 1 2` | `3:1 1:1 2:1` | `3 1 2` |
| `4 4 4` | `4:3` | `4` |
| vacío | vacío | vacío |

Observa la segunda fila: la salida no va de menor a mayor. El orden correcto es el de llegada.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Con el array vacío la línea de salida es `-`. Los valores pueden ser negativos.

Si falla, vuelve a la sección «Contar y deduplicar sin un bucle escondido» del tema.
