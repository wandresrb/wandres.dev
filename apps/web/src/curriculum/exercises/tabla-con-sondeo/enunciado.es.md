# Una tabla con sondeo lineal

Escribe una tabla de enteros a enteros con sondeo lineal. No uses `HashMap`.

Cada celda es `Vacia`, `Lapida` u `Ocupada(clave, valor)`. La posición inicial de una clave es `clave.rem_euclid(m)`, y el sondeo avanza de uno en uno con vuelta.

- Empieza con **8 celdas**.
- `buscar(k)`: sigue el sondeo. Se detiene en una `Vacia`. Pasa por encima de las `Lapida`.
- `poner(k, v)`: si `k` ya está, reemplaza y devuelve el anterior. Si no, comprueba si `10 * (vivas + lapidas + 1) > 7 * m`. Si es así, duplica las celdas y reinserta **solo las vivas**: las lápidas desaparecen. Después coloca la clave en la **primera lápida** del sondeo si la hay; si no, en la primera vacía.
- `quitar(k)`: deja una `Lapida` y devuelve el valor.
- `celdas()`, `lapidas()` para comprobar.

Al reutilizar una lápida, `lapidas` baja en 1. **Ejemplo.** Con 8 celdas: `poner(0, a)`, `poner(8, b)` deja el 8 en la posición 1. `quitar(0)` deja una lápida en la 0. `buscar(8)` sigue encontrando b. `poner(16, c)` reutiliza la lápida de la 0.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
