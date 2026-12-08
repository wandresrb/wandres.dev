# Rank y select

Escribe un array de bits consultable, sobre `Vec<u64>`: el bit `i` está en la palabra `i / 64`, posición `i mod 64`, contando desde el bit menos significativo.

- `construir(posiciones, n)`: `n` bits, con unos en esas posiciones. Calcula `resumen`, con una entrada por palabra: los unos antes de ella.
- `rank(i)`: unos en `[0, i)`, para `i` entre 0 y `n`. Debe ser O(1): resumen más `count_ones` de la palabra enmascarada. **No recorras.** Cuidado con la máscara si `i mod 64` es 0 y con `i = n`.
- `select(j)`: la posición del uno número `j`, desde 0, o `None`. Búsqueda binaria sobre `rank`: la menor `i` con `rank(i + 1) > j`.

Hay un contador: `lecturas()` suma 1 por cada palabra leída dentro de `rank`. Con esto se comprueba que es 1 por llamada, sin importar `n`.

**Ejemplo.** Bits `1 0 1 1 0 0 1 0`: `rank(4)` es 3, `rank(7)` es 4, `select(2)` es 3, `select(4)` no existe.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
