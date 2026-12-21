# El mínimo de comparaciones

Un equipo recibe un parche que promete ordenar más rápido. Antes de revisar el código, quieres una comprobación que descarte las promesas imposibles: cuántas comparaciones hace falta en el peor caso, con cualquier algoritmo que solo compare.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`. Trabaja con enteros: `f64` no tiene precisión para `n!` grandes.

**`ordenes(n: u32) -> u128`** devuelve `n!`, el número de órdenes posibles de `n` valores distintos. Por convención, `0! = 1`.

**`minimo(n: u32) -> u32`** devuelve el mínimo de comparaciones en el peor caso: el menor `h` con `2^h ≥ n!`, es decir, `⌈log₂ n!⌉`.

**`posible(n: u32, c: u32) -> bool`** dice si un ordenamiento por comparaciones **podría** ordenar cualquier entrada de `n` valores con como mucho `c` comparaciones. Es posible solo si `c` llega al mínimo. Esta función solo descarta lo imposible: que sea `true` no significa que exista el algoritmo.

## Ejemplos

| `n` | `ordenes` | `minimo` |
|---|---|---|
| 0 | 1 | 0 |
| 1 | 1 | 0 |
| 2 | 2 | 1 |
| 3 | 6 | 3 |
| 4 | 24 | 5 |
| 5 | 120 | 7 |
| 8 | 40320 | 16 |
| 10 | 3628800 | 22 |
| 20 | 2432902008176640000 | 62 |

`posible(3, 2)` es `false`: dos comparaciones dan a lo sumo 4 hojas y hacen falta 6. `posible(3, 3)` es `true`. `posible(4, 4)` es `false`, y con `n · ⌈log₂ n⌉` obtendrías 8, que no es el mínimo.

Fíjate en el redondeo: `2^h ≥ n!` pide redondear hacia arriba. Con potencias exactas, como `n! = 2` para `n = 2`, el mínimo es justo `h = 1`.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

`n` llega hasta 33: `33!` cabe en `u128`, y `2^h` también, porque `h` no pasa de 123.

Si falla, vuelve a la sección «El árbol de decisión y el mínimo de comparaciones» del tema.
