# Pares y tramos con suma k

Un equipo de finanzas concilia movimientos de una cuenta. Primero quiere saber si dos movimientos se compensan hasta sumar un importe. Después, cuántos periodos seguidos suman exactamente ese importe. Los movimientos pueden ser negativos, y son tantos que dos bucles no alcanzan.

## Lo que hay que escribir

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.

**`par_con_suma(a: &[i64], k: i64) -> Option<(usize, usize)>`** devuelve las posiciones `(i, j)`, con `i < j`, del primer par que se completa al recorrer el array de izquierda a derecha: el de menor `j`. Si varios valores anteriores sirven, usa la posición **más reciente** de ese valor. Si no hay par, devuelve `None`.

**`tramos_con_suma(a: &[i64], k: i64) -> u64`** cuenta los tramos contiguos no vacíos que suman `k`.

## Ejemplos

| Operación | `a` | `k` | Resultado | Por qué |
|---|---|---|---|---|
| par | `3 8 5 1 6` | 9 | `1 3` | el 1 encuentra al 8 |
| par | `5 3 7` | 10 | `1 2` | el 5 no se empareja consigo mismo |
| par | `5 5` | 10 | `0 1` | dos valores iguales en posiciones distintas sí |
| par | `1 2` | 9 | `-` | no hay par |
| par | `4 4 4` | 8 | `0 1` | al llegar a la posición 1 solo se ha visto la 0 |
| tramos | `2 1 3 -3 3 1` | 3 | 5 | el ejemplo del tema |
| tramos | `1 -1 1 -1 1` | 0 | 6 | sumas repetidas |
| tramos | `3` | 3 | 1 | el tramo empieza en la posición 0 |
| tramos | vacío | 0 | 0 | no hay tramos no vacíos |

## Cómo se comprueba

El programa recibe una operación por línea y responde una línea:

- `par k v₀ v₁ …` responde `i j` o `-`;
- `tramos k v₀ v₁ …` responde la cuenta.

Si falla, vuelve a la sección «¿Ya vi lo que me falta?» del tema.
