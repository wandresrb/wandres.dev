# Merge sort estable

Una tienda guarda sus pedidos ordenados por cliente y quiere ordenarlos por fecha sin perder ese orden: dentro de cada fecha, los pedidos deben seguir por cliente. Hace falta un ordenamiento **estable**, y vas a escribirlo.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`. No uses `sort` ni `sort_by`.

Cada elemento es un par `(clave, etiqueta)`, de tipo `Par = (i64, i64)`. Se ordena solo por la clave. La etiqueta es lo que permite ver si los iguales conservaron su orden: nunca se compara.

**`mezclar(izq: &[Par], der: &[Par]) -> (Vec<Par>, u64)`** recibe dos arrays ordenados por clave y devuelve el array mezclado y las comparaciones de claves. En cada paso compara los dos frentes; con claves iguales, toma el de `izq`. Cuando una lista se acaba, copia el resto de la otra sin comparar.

**`merge_sort(a: &[Par]) -> (Vec<Par>, u64)`** devuelve el array ordenado de forma estable y el total de comparaciones de todas sus mezclas. Parte con `mitad = n / 2` en división entera: la izquierda son las primeras `mitad` posiciones. Con `n ≤ 1` no compara nada.

## Ejemplos

| Llamada, solo con claves | Resultado | Comparaciones |
|---|---|---|
| `mezclar([2, 5, 6], [1, 3, 4])` | `[1, 2, 3, 4, 5, 6]` | 4 |
| `mezclar([1, 2], [])` | `[1, 2]` | 0 |
| `merge_sort([38, 27, 43, 3, 9, 82, 10, 5])` | `[3, 5, 9, 10, 27, 38, 43, 82]` | 17 |
| `merge_sort([1, 2, 3, 4, 5, 6, 7, 8])` | `[1, 2, 3, 4, 5, 6, 7, 8]` | 12 |
| `merge_sort([6, 2, 5, 1, 4, 3])` | `[1, 2, 3, 4, 5, 6]` | 9 |

Con pares, `merge_sort([(2, 0), (1, 1), (2, 2), (1, 3)])` devuelve `[(1, 1), (1, 3), (2, 0), (2, 2)]`: en cada clave, las etiquetas siguen el orden de entrada.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Los arrays tienen hasta 2000 pares.

Si falla, vuelve a la sección «Mezclar dos listas ordenadas» del tema.
