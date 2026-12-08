# Insertar y borrar en un array fijo

Vas a escribir a mano lo que hacen `Vec::insert` y `Vec::remove`, sobre un bloque cuyo tamaño no cambia. No uses esos métodos: el bloque es un array `[i64; 8]` y lo mueves tú.

- `leer(i)` devuelve el valor de la posición `i`, o `None` si `i ≥ longitud`.
- `insertar(i, x)` abre un hueco en la posición `i` y escribe `x`. Vale `i ≤ longitud`: `i = longitud` es agregar al final. Si `i > longitud` o el bloque está lleno, devuelve `false` y no toca nada.
- `borrar(i)` quita y devuelve el valor de la posición `i`, cerrando el hueco. Si no existe, devuelve `None`.
- `movidos()` devuelve cuántos valores se han movido en total. Escribir el valor nuevo no cuenta: cuenta cada valor que cambia de celda.
- `direccion(base, tam, i)` devuelve la dirección de memoria de la posición `i`: no recorre nada.

**Ejemplo.** Con `[1, 2, 3]`, `insertar(1, 9)` deja `[1, 9, 2, 3]` y suma 2 a `movidos`. Luego `borrar(0)` devuelve 1, deja `[9, 2, 3]` y suma 3.

**Cuidado con el orden de copia.** Al insertar se copia de atrás hacia adelante; al borrar, de adelante hacia atrás. Al revés se pisan valores.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
