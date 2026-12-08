# El k-ésimo y sus pivotes

Un panel de métricas necesita el percentil 99 de los tiempos de respuesta, y ordenar todas las muestras cada minuto es demasiado. Vas a escribir quickselect. Como el resultado por sí solo no dice si seguiste un solo lado, también devuelves dónde cayó cada pivote: esa lista es la huella del algoritmo.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`seleccionar(a: &mut [i32], k: usize) -> (i32, Vec<usize>)`** devuelve el k-ésimo menor, con `k` desde 1 y `1 ≤ k ≤ longitud(a)`, y las posiciones en que cayó cada pivote, en orden.

Sigue exactamente el algoritmo del tema, porque la lista depende de él:

- rango inicial `lo = 0`, `hi = n − 1` y `objetivo = k − 1`;
- si `lo = hi`, añade `lo` a la lista y termina con `a[lo]`;
- parte con el pivote `a[hi]`, comparando con `<` estricto, y añade su posición `p`;
- si `p = objetivo`, termina con `a[p]`; si `objetivo < p`, sigue con `hi = p − 1`; si no, con `lo = p + 1`.

No ordenes el array ni toques el lado descartado.

## Ejemplos

| `a` | `k` | Valor | Posiciones | Por qué |
|---|---|---|---|---|
| `[3, 7, 2, 9, 5, 1, 8]` | 5 | 7 | `5 0 2 4` | el ejemplo del tema |
| `[9, 8, 7, 6, 5, 4, 3, 2, 1]` | 2 | 2 | `0 8 1` | todos los pivotes caen en un extremo |
| `[1, 2, 3, 4, 5, 6, 7, 8]` | 8 | 8 | `7` | el primer pivote ya es la respuesta |
| `[4]` | 1 | 4 | `0` | rango de un solo valor |
| `[5, 5, 5]` | 2 | 5 | `0 1` | con `<` estricto los iguales van a la derecha |

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Si falla, vuelve a la sección «Partir y seguir por un solo lado» del tema.
