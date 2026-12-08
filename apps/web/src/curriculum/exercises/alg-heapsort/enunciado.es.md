# Heapsort con sus estados

Un dispositivo con muy poca memoria tiene que ordenar lecturas sin un array auxiliar y sin arriesgarse a un peor caso cuadrático. Heapsort cumple las dos cosas. Para comprobar que sigues el algoritmo, y no otro que también ordene, se mira el array después de cada paso.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`construir(a: &mut [i32])`** convierte `a` en un heap máximo, bajando desde el último padre `⌊n / 2⌋ − 1` hasta la raíz.

**`extraer(a: &mut [i32], fin: usize)`** intercambia `a[0]` con `a[fin]` y baja la raíz dentro del heap que queda, las posiciones `0` a `fin − 1`.

Al bajar, los hijos de `i` están en `2i + 1` y `2i + 2`. Cambia con el hijo mayor; si los dos son iguales, con el izquierdo. Si el padre es mayor o igual que su hijo mayor, para.

## Ejemplos

Con `a = [4, 7, 2, 9, 5, 8]`:

| Operación | Array |
|---|---|
| `estado 0` (tras construir) | `9 7 8 4 5 2` |
| `estado 1` (una extracción) | `8 7 2 4 5 9` |
| `estado 2` | `7 5 2 4 8 9` |
| `estado 5` (todo extraído) | `2 4 5 7 8 9` |

Con `t` extracciones, las últimas `t` posiciones ya están en su sitio y no deben moverse.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Si falla, vuelve a la sección «Heapsort: ordenar en el sitio» del tema.
