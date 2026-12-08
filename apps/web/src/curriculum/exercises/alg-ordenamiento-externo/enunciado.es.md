# Ordenamiento externo

Un equipo ordena archivos enormes y quiere prever cuánto tardará antes de lanzar el trabajo. Vas a simular el ordenamiento externo del tema. No hay disco de verdad: los datos están en un array, pero las corridas, el grado de mezcla y las cuentas son las reales.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`ordenar_externo(valores: &[i64], m: usize, b: usize) -> Resultado`**, con `m` los registros que caben en memoria y `b` los registros por bloque. Siempre se cumple `m ≥ 3 × b`.

1. **Corridas.** Parte `valores` en tramos seguidos de `m` registros, el último quizá menor, y ordena cada uno.
2. **Mezcla.** Con `k = m / b − 1`, división entera, mezcla las corridas por grupos de `k` seguidas, en orden. Un grupo incompleto, incluso de una sola corrida, también pasa a la siguiente ronda. Cada ronda es una **pasada**. Repite hasta que quede una corrida.
3. **Transferencias.** Cada fase lee y escribe todo el archivo: `2 × ⌈n / b⌉ × (1 + pasadas)`, con `n` el número de registros.

`Resultado` tiene `corridas`, las iniciales; `pasadas`; `transferencias`, y `ordenado`.

Con `valores` vacío, todo es cero. Si los datos caben en una sola corrida, hay 0 pasadas y `2 × ⌈n / b⌉` transferencias.

## Ejemplos

| Entrada | `m` | `b` | Respuesta | Por qué |
|---|---|---|---|---|
| `9 2 7 4 8 1 6 3 5 0 11 10` | 3 | 1 | `4 2 72` y los valores ordenados | es el ejemplo del tema |
| 5 valores | 10 | 2 | `1 0 6` y los valores ordenados | cabe en memoria: `2 × 3 × 1` |
| 7 valores | 3 | 1 | `3 2 42` y los valores ordenados | 3 corridas y grado 2: dos pasadas |

En el tercer caso, la primera pasada mezcla dos corridas y pasa la tercera tal cual. Esa tercera corrida cuenta igual, porque la pasada recorre todo el archivo.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

La respuesta es `corridas pasadas transferencias` seguido de los valores ordenados. Puedes usar `sort` para ordenar cada corrida. Para la mezcla usa un heap o una búsqueda lineal entre las cabezas, como prefieras.

Si falla, vuelve a la sección «Ordenar un archivo gigante» del tema.
