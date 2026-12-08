# Busca con un hash rodante

Escribe Rabin-Karp sobre bytes. La sesión te da `b` y `m`, y los llevas en una estructura `Buscador`.

- `hash(s)`: `h ← (h · b + byte) mod m`, de izquierda a derecha, con `u64`.
- `buscar(texto, patron)`: todas las posiciones donde aparece, en orden. Calcula el hash de la primera ventana y **muévelo**: no lo recalcules. Cuando el hash coincide, compara los bytes de verdad.
- `confirmaciones()`: cuántas veces se compararon bytes, acumulado. Con una `m` pequeña verás confirmaciones de más: cada una es una colisión descartada.

Con `m = 2` y `b = 2` casi todo colisiona, y las posiciones deben seguir siendo exactas. Si `patron` es más largo que el texto, no hay posiciones. Un patrón vacío no se usa.

**Ejemplo.** Con `b = 256`, `m = 101`: `buscar("abracadabra", "abra")` da 0 y 7.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
