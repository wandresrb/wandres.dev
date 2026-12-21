# El punto de equilibrio

Una biblioteca interna decide sola si ordena un array antes de buscar en él. Para decidirlo necesita saber cuántas búsquedas hacen falta para que ordenar compense, en el peor caso. Vas a escribir esa cuenta.

## Lo que hay que escribir

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`. Trabaja con enteros, sin `f64`: los logaritmos con decimales pierden exactitud.

**`costo_ordenar(n: u64) -> u64`** devuelve el máximo de comparaciones de merge sort con `n ≥ 1`:

```text
n · c − 2^c + 1,   con c = ⌈log₂ n⌉
```

`⌈log₂ n⌉` es el menor `c` con `2^c ≥ n`.

**`costo_binaria(n: u64) -> u64`** devuelve el máximo de comparaciones de una búsqueda binaria con `n ≥ 1`: `⌊log₂ n⌋ + 1`, donde `⌊log₂ n⌋` es el mayor `f` con `2^f ≤ n`.

**`equilibrio(n: u64) -> Option<u64>`** devuelve el menor número de búsquedas `q ≥ 1` que cumple:

```text
costo_ordenar(n) + q · costo_binaria(n) < q · n
```

Es menor estricto: un empate no compensa. Si ningún `q` lo cumple, devuelve `None`. Eso ocurre cuando una búsqueda lineal no cuesta más que una binaria.

## Ejemplos

| `n` | `costo_ordenar` | `costo_binaria` | `equilibrio` | Comprobación |
|---|---|---|---|---|
| 1 | 0 | 1 | ninguno | lineal y binaria cuestan 1 |
| 3 | 3 | 2 | 4 | con 3: 9 frente a 9 es empate; con 4: 11 frente a 12 |
| 4 | 5 | 3 | 6 | con 5 empata: 20 frente a 20 |
| 300 | 2189 | 9 | 8 | 2261 frente a 2400 |
| 1024 | 9217 | 11 | 10 | 9327 frente a 10 240 |

## Cómo se comprueba

Una operación por línea y una línea de respuesta:

- `ordenar n` responde `costo_ordenar(n)`;
- `binaria n` responde `costo_binaria(n)`;
- `equilibrio n` responde el número o `nunca`.

`n` llega hasta 10¹², y las cuentas caben en `u64`. No busques `q` probando de uno en uno sin pensar: despeja la desigualdad.

Si falla, vuelve a la sección «Ordenar para buscar es una inversión» del tema.
