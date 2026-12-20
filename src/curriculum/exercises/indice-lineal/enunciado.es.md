# Un índice lineal

Escribe un índice aprendido de una sola recta sobre un `Vec<i64>` ordenado y sin repetidos.

- `entrenar(claves)`: la recta pasa por el primer punto y el último: `pos ≈ a · clave + b`, con `a = (n − 1) / (k_últ − k_prim)` y `b = −a · k_prim`, en `f64`. Con una sola clave, `a = 0`.
- `predecir(k)`: `round(a·k + b)`, limitado a `[0, n − 1]`.
- El **error máximo** `e` es la mayor distancia entre `predecir(claves[i])` e `i`, calculada al entrenar.
- `buscar(k)`: búsqueda binaria solo en `[predecir(k) − e, predecir(k) + e]`, recortado al array. Cada comparación suma 1. Una clave que está **debe** aparecer: es lo que garantiza `e`.

**Ejemplo.** Con `10, 20, …, 100`, el error es 0 y `buscar(50)` da la posición 4 con 1 comparación. Con `1, 2, 3, 4, 5, 6, 7, 1000`, el error es 6: la ventana abarca casi todo.

Compara `comparaciones` con los dos casos: es la lección del tema.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
