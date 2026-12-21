# Una caché LRU en O(1)

Escribe una caché LRU. Puedes usar `HashMap`. La lista doble la escribes tú, sobre un `Vec<Nodo>` con índices `anterior` y `siguiente`, y usa la lista para el orden: no ordenes ni busques en ella.

- `nueva(capacidad)`, con capacidad ≥ 1.
- `leer(k)`: el valor, o `None`. Si está, pasa a ser la más reciente.
- `poner(k, v)`: si está, cambia el valor y pasa a ser la más reciente. Si no, y está llena, expulsa la menos reciente **de la lista y de la tabla**. Después inserta.
- `orden()`: las claves de la más reciente a la más vieja, recorriendo la lista.
- `expulsadas()`: cuántas se han expulsado.

**Ejemplo.** Capacidad 2: `poner(1, a)`, `poner(2, b)`, `leer(1)`, `poner(3, c)` expulsa el 2. `orden()` da 3, 1.

Reutiliza la posición del nodo expulsado, o deja que el `Vec` crezca: las dos valen.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
