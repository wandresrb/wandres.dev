# Una tabla particionada

Escribe una tabla de contadores particionada: `N` particiones, cada una un `Mutex<HashMap<i64, i64>>`. La versión real tendría un hilo por partición y una cola; aquí dejamos el candado, que ya casi no se disputa, y nos centramos en el reparto.

- `nueva(n)`.
- `particion(k)`: `mezcla(k) % n`. `mezcla` ya está: evita que claves seguidas caigan juntas.
- `sumar(k, x)`: suma en la partición de `k`, tocando **solo** esa partición.
- `leer(k)`: 0 si no está.
- `total()`: suma todas las particiones. Es la operación cara, y por eso debe ser la rara.
- `tocadas()`: cuántas particiones se han bloqueado en total. `sumar` y `leer` suman 1, y `total` suma `n`.

La sesión tiene `carrera h m`: `h` hilos suman `m` veces 1 en sus propias claves. El total debe ser exacto.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
