# Quicksort con partición de Lomuto

Una biblioteca de ordenamiento en memoria usa quicksort para no pedir un segundo array. Vas a escribir su pieza central, la partición, y a medir las comparaciones para ver con tus números por qué un array ordenado es la entrada más cara de esta versión.

## Lo que hay que escribir

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`. No uses `sort`.

**`partir(a: &mut [i64], lo: usize, hi: usize) -> usize`** parte el trozo `a[lo..=hi]` con `lo ≤ hi`, exactamente así, y devuelve la posición final del pivote:

```text
pivote ← a[hi]
i ← lo
para j desde lo hasta hi − 1:
    si a[j] ≤ pivote:
        intercambiar a[i] y a[j]
        i ← i + 1
intercambiar a[i] y a[hi]
devolver i
```

Las posiciones fuera del trozo no se tocan. El orden exacto importa: dos particiones válidas pueden dejar el array distinto, y aquí se pide esta.

**`quicksort(a: &mut [i64]) -> u64`** ordena `a` en el sitio y devuelve el total de comparaciones `a[j] ≤ pivote`. Parte todo el array y recursa sobre el lado izquierdo primero, sin incluir el pivote. Un trozo de 0 o 1 valores no se parte.

## Ejemplos

| Entrada | Tras partir todo el array | Pivote en | Comparaciones de quicksort |
|---|---|---|---|
| `[7, 2, 1, 6, 8, 5, 3, 4]` | `[2, 1, 3, 4, 8, 5, 7, 6]` | 3 | 14 |
| `[3, 8, 2, 5, 1, 4]` | `[3, 2, 1, 4, 8, 5]` | 3 | 9 |
| `[1, 2, 3, 4, 5, 6, 7, 8]` | `[1, 2, 3, 4, 5, 6, 7, 8]` | 7 | 28 |
| `[5, 5, 5]` | `[5, 5, 5]` | 2 | 3 |
| `[9]` | `[9]` | 0 | 0 |

Con `lo` y `hi` interiores: partir `[9, 3, 1, 2, 0]` con `lo = 1`, `hi = 3` deja `[9, 1, 2, 3, 0]` y devuelve 2. Fíjate en que no es un intervalo de todo el array.

## Cómo se comprueba

Una operación por línea y una línea de respuesta:

- `partir lo hi v₀ v₁ …` responde el array y, tras `#`, la posición;
- `ordenar v₀ v₁ …` responde el array ordenado;
- `comparaciones v₀ v₁ …` responde el total.

Los arrays tienen entre 1 y 1500 valores, y se incluyen arrays ya ordenados y con muchos repetidos.

Si falla, vuelve a la sección «Partir: el pivote cae en su sitio» del tema.
