# Un diccionario sobre un array ordenado

Escribe un diccionario de enteros sobre un `Vec<i64>` ordenado y sin repetidos. Todo se apoya en una sola función de búsqueda.

- `posicion(x)` devuelve la primera posición cuya clave es **mayor o igual** que `x`; si todas son menores, devuelve `longitud`. Es la búsqueda binaria con intervalo `[lo, hi)`, sin parar al encontrar: si `a[mid] < x`, `lo ← mid + 1`; si no, `hi ← mid`. Cada vuelta compara una vez: suma 1 a `comparaciones`.
- `contiene(x)`: usa `posicion`.
- `insertar(x)`: si ya está, devuelve `false`. Si no, lo coloca en su posición (aquí sí puedes usar `Vec::insert`) y devuelve `true`.
- `borrar(x)`: si no está, devuelve `false`.
- `rango(a, b)`: cuántas claves hay con `a ≤ clave < b`. Con dos llamadas a `posicion`: no recorras.

**Ejemplo.** Con claves `[3, 8, 15, 22]`: `posicion(8)` es 1, `posicion(9)` es 2, `posicion(100)` es 4 y `rango(8, 22)` es 2.

No uses `binary_search` ni `partition_point`: las comparaciones cuentan. Con 7 claves, `posicion` hace exactamente 3 comparaciones.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
