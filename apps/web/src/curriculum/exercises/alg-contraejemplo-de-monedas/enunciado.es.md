# El menor contraejemplo de las monedas

Una caja registradora da el cambio con la regla de siempre: la moneda más grande que cabe, y repetir. Tu equipo quiere usarla en un país nuevo y necesita saber si esa regla da siempre el menor número de monedas. Vas a escribir la herramienta que lo comprueba: la regla, la respuesta exacta y la búsqueda del primer caso en que difieren.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`. La lista `monedas` siempre incluye el 1, no tiene repetidos y **puede llegar en cualquier orden**.

**`voraz(monedas: &[u32], c: u32) -> u32`** devuelve cuántas monedas usa la regla de la moneda mayor para pagar `c`. Con `c = 0`, devuelve 0.

**`optimo(monedas: &[u32], c: u32) -> u32`** devuelve el menor número de monedas para pagar `c`, con la tabla del tema: `mejor[c]` es el menor `mejor[c − m] + 1`, para cada moneda `m ≤ c`.

**`primer_fallo(monedas: &[u32], limite: u32) -> Option<u32>`** devuelve la menor cantidad `c`, con `1 ≤ c ≤ limite`, en la que `voraz` y `optimo` difieren. Si no hay ninguna, devuelve `None`.

## Ejemplos

| Llamada | Resultado | Por qué |
|---|---|---|
| `voraz([1, 7, 10], 14)` | 5 | 10 + 1 + 1 + 1 + 1 |
| `optimo([1, 7, 10], 14)` | 2 | 7 + 7 |
| `primer_fallo([1, 7, 10], 100)` | 14 | |
| `primer_fallo([1, 7, 10], 13)` | nada | el fallo queda fuera del límite |
| `primer_fallo([10, 1, 5, 25], 100)` | nada | esta regla sí sirve con este sistema |
| `primer_fallo([1, 3, 4], 20)` | 6 | 4 + 1 + 1 frente a 3 + 3 |

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

`c` y `limite` llegan hasta 2000, y las monedas son como mucho 2000.

Si falla, vuelve a la sección «Cuando falla: el contraejemplo» del tema.
