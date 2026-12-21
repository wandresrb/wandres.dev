# Conteo estable y dígitos

Un sistema de analítica ordena millones de enteros de tamaño fijo. Comparar es caro y el rango de cada cifra es pequeño, así que se usa el ordenamiento por dígitos. Vas a escribir su pieza central, el conteo **estable**, y las pasadas que se apoyan en ella.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`. No uses `sort` ni comparaciones entre valores para ordenar.

Cada elemento es un par `(clave, etiqueta)`, de tipo `Par = (u64, i64)`, con `clave` entre 0 y `k`.

**`conteos(a: &[Par], k: usize) -> Vec<usize>`** devuelve `c`, de longitud `k + 1`, con `c[v]` igual a cuántas claves valen `v`.

**`inicios(a: &[Par], k: usize) -> Vec<usize>`** devuelve `inicio`, de longitud `k + 1`, con `inicio[v]` igual a cuántas claves son menores que `v`: la posición donde empieza `v`.

**`ordenar_conteo(a: &[Par], k: usize) -> Vec<Par>`** ordena por clave con las tres pasadas del tema: contar, acumular y colocar **de izquierda a derecha**, adelantando `inicio` en cada escritura. Los iguales conservan su orden. No reconstruyas desde los conteos: se perderían las etiquetas.

**`tras_pasadas(a: &[u64], p: u32) -> Vec<u64>`** devuelve el array tras las primeras `p` pasadas estables del ordenamiento por dígitos, en base 10, **desde las unidades**. Con `p = 0` es la entrada. Cada pasada usa como clave la cifra `(x / 10^q) % 10`, con `q` de 0 a `p − 1`.

## Ejemplos

Con claves `[3, 1, 2, 1, 0, 3, 1]` y `k = 3`:

| Función | Resultado |
|---|---|
| `conteos` | `[1, 3, 1, 2]` |
| `inicios` | `[0, 1, 4, 5]` |

`ordenar_conteo` sobre `[(2, 10), (1, 11), (2, 12), (1, 13)]` con `k = 2` devuelve `[(1, 11), (1, 13), (2, 10), (2, 12)]`: en cada clave, las etiquetas siguen el orden de entrada.

Con `[329, 457, 657, 839, 436, 720, 355]`:

| `p` | `tras_pasadas` |
|---|---|
| 1 | `[720, 355, 436, 457, 657, 329, 839]` |
| 2 | `[720, 329, 436, 839, 355, 457, 657]` |
| 3 | `[329, 355, 436, 457, 657, 720, 839]` |

Una clave `k` que no aparece tiene conteo 0, y su inicio es igual al de la siguiente clave.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

`k` llega hasta 1000, y los arrays hasta 2000 valores de hasta 12 cifras.

Si falla, vuelve a la sección «Contar en lugar de comparar» del tema.
