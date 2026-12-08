# Una tabla hash con encadenamiento

Escribe una tabla hash de enteros a enteros con encadenamiento. No uses `HashMap`.

- Empieza con **4 cubetas**.
- La cubeta de una clave es `clave.rem_euclid(m)`, donde `m` es el número de cubetas. El hash de un entero es el propio entero: acepta claves negativas.
- `poner(k, v)`: si `k` ya está, reemplaza el valor y devuelve el anterior. Si no, comprueba **antes de insertar** si `(n + 1) / m > 0,75` (con enteros: `4 * (n + 1) > 3 * m`). Si es así, duplica las cubetas y recoloca cada clave. Después inserta al final de su cadena.
- `buscar(k)` y `quitar(k)`: `quitar` no encoge la tabla.
- `cubetas()`: cuántas hay. `cadena(i)`: las claves de la cubeta `i`, en orden.

**Ejemplo.** Insertar 9, 2 y 7: la tercera pasaría de 0,75 sobre 4 (3/4 no pasa). La cuarta sí: 4/4 pasa, y antes de insertarla hay 8 cubetas.

Tras crecer, `cadena(1)` contiene 9, porque `9 mod 8 = 1`.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
