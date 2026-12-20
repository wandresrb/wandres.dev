# Quickselect sin entradas malas

Un servicio de métricas calcula percentiles con quickselect usando el primer valor como pivote. Funcionó meses, hasta que un cliente envió datos ordenados y otro envió miles de valores iguales: los dos dejaron el servicio colgado. Vas a escribir la versión que no tiene entradas malas.

Aquí no se mide el tiempo. Se cuentan las comparaciones, y por eso **todas** tus comparaciones entre valores tienen que pasar por `cuenta.compara`.

## Lo que hay que escribir

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.

```rust
pub fn kesimo(a: &[i64], k: usize, azar: &mut Azar, cuenta: &mut Cuenta) -> i64
```

Devuelve el `k`-ésimo menor de `a`, contando desde 1: con `k = 1`, el menor. Si hay repetidos, cuentan por separado. `a` no está vacío y `1 ≤ k ≤ a.len()`.

Dos herramientas vienen ya escritas en `src/lib.rs` (no las cambies):

- `azar.dame(n)` devuelve una posición al azar entre 0 y `n − 1`.
- `cuenta.compara(x, y)` devuelve un `std::cmp::Ordering` y suma 1 a la cuenta.

Elige el pivote con `azar` y parte en **tres** grupos, como en el tema: menores, iguales y mayores. No ordenes el array.

## Estándar de paso

Cada operación responde el valor y un veredicto. El veredicto es `ok` si hiciste como mucho `12 · n + 100` comparaciones, y `lento` si hiciste más.

Ese límite deja mucho margen: tu versión hará del orden de 4n comparaciones en promedio con cualquier entrada, y es prácticamente imposible que supere 12n con n grande. Fíjate en que no es una garantía: es una probabilidad tan pequeña que no la verás.

## Ejemplos

| Entrada | `k` | Respuesta |
|---|---|---|
| `[7, 2, 9, 4, 1, 8, 5]` | 4 | `5 ok` |
| `[5, 5, 5, 5]` | 3 | `5 ok` |
| `[3]` | 1 | `3 ok` |
| 1, 2, …, 3000, ordenado | 3000 | `3000 ok` |
| 3000 valores iguales a 0 | 1500 | `0 ok` |

Con el primer valor como pivote, el cuarto caso responde `3000 lento`. Con partición en dos, el quinto también.

## Casos borde

- `k = 1` y `k = n`.
- Todos los valores iguales.
- Datos ordenados o en orden inverso.

## Cómo se comprueba

Una operación por línea:

- `kesimo k semilla v₀ v₁ …` responde `valor veredicto`;
- `patron tipo n k semilla` hace lo mismo con una entrada de `n` valores que arma la sesión, donde `tipo` es `ordenado`, `inverso`, `iguales` o `mezcla`.

Si falla, vuelve a «El azar contra el adversario».
