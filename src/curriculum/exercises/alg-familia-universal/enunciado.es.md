# Comprueba una familia universal

Una promesa de probabilidad se puede comprobar contando, si la familia es pequeña. Vas a recorrer todas las funciones de la familia del tema y a contar en cuántas chocan dos claves. Es la demostración hecha cuenta.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`hash(p: u64, m: u64, a: u64, b: u64, x: u64) -> u64`** devuelve `((a × x + b) mod p) mod m`.

**`colisiones(p: u64, m: u64, x: u64, y: u64) -> u64`** cuenta los pares `(a, b)`, con `a` de 1 a `p − 1` y `b` de 0 a `p − 1`, con `hash(p, m, a, b, x) = hash(p, m, a, b, y)`.

**`cota(p: u64, m: u64) -> u64`** devuelve `⌊p × (p − 1) / m⌋`: como mucho en cuántas funciones pueden chocar dos claves distintas, según el teorema del tema.

`p` es primo, con `p ≤ 200`, y `x`, `y` son distintos y menores que `p`. Fíjate en que `a` nunca vale 0: con `a = 0` la función es constante y todas las claves chocan.

## Ejemplos

| Operación | Respuesta | Por qué |
|---|---|---|
| `h 17 5 3 2 1` | `0` | `5 mod 17 = 5`, y `5 mod 5 = 0` |
| `h 17 5 3 2 14` | `0` | `44 mod 17 = 10`, y `10 mod 5 = 0` |
| `colisiones 17 5 3 8` | `42` | es el ejemplo del tema |
| `cota 17 5` | `54` | `272 / 5`, sin decimales |
| `colisiones 11 3 2 7` | `30` | de 110 funciones |
| `cota 11 3` | `36` | |

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Si falla, vuelve a la sección «Una familia universal» del tema.
