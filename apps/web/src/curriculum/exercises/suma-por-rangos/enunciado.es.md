# Suma por rangos con actualización

Escribe un segment tree de sumas, iterativo, sobre un array. Si la longitud no es potencia de 2, rellena con ceros hasta la siguiente.

- `construir(valores)`: copia las hojas a `t[n..2n)` y calcula cada nodo interno de `n − 1` a 1 como la suma de sus hijos. Debe ser O(n).
- `cambiar(i, v)`: escribe la hoja y recalcula el camino a la raíz.
- `suma(x, y)`: la suma de `[x, y)`, con el bucle del tema.
- `visitas()`: cuántas celdas de `t` has leído en total dentro de `suma`. Ahí se ve que no recorres el rango: con 8 valores, `suma(1, 6)` lee 3 celdas.

**Ejemplo.** Con `[5, 3, 7, 1]`, `suma(1, 3)` es 10. Tras `cambiar(2, 2)`, es 5.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
