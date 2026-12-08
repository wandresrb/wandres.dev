# La ruta crítica

Un equipo planifica un proyecto: cada arista `a → b` con peso `w` dice que `b` empieza `w` días después de `a`. Quieren saber cuánto tarda como mínimo cada hito, que es la cadena más larga, y también el camino más barato en una red de costos, donde un peso negativo es un descuento. Los dos problemas salen del mismo algoritmo.

El grafo no tiene ciclos: siempre es un DAG.

## Lo que hay que escribir

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.

**`minimos(n: usize, aristas: &[(usize, usize, i64)], s: usize) -> Vec<Option<i64>>`** devuelve la distancia mínima desde `s` a cada vértice, o `None` si no se alcanza.

**`maximos(n: usize, aristas: &[(usize, usize, i64)], s: usize) -> Vec<Option<i64>>`** devuelve la distancia máxima, con el mismo significado.

Calcula un orden topológico y relaja en ese orden, saltando los vértices sin distancia. `dist[s]` es 0.

## Ejemplos

Aristas 0→1 (3), 0→2 (5), 1→2 (−4), 1→3 (6), 2→3 (2), 2→4 (3), 3→5 (1), 4→5 (2), con `s = 0`:

| Operación | Respuesta |
|---|---|
| `min 0` | `0 3 -1 1 2 2` |
| `max 0` | `0 3 5 9 8 10` |

Aristas 2→0 (−3), 2→5 (−5), 2→4 (4), 0→3 (−4), 0→5 (4), 3→4 (3), 5→4 (6), 1→4 (−1), con `s = 2`:

| Operación | Respuesta |
|---|---|
| `min 2` | `-3 - 0 -7 -4 -5` |

El vértice 1 no se alcanza y su arista no debe contar. Fíjate en que las aristas van de números mayores a menores: procesar por número de vértice da un resultado equivocado.

## Cómo se comprueba

El programa recibe una operación por línea y responde una línea:

- `grafo n` y `arista a b w` responden `ok`;
- `min s` y `max s` responden las `n` distancias; `-` para `None`.

Si falla, vuelve a la sección «Caminos en un grafo sin ciclos» del tema.
