# De pesos a pasos

Un mapa de una ciudad pequeña dice cuántos minutos tarda cada calle de un solo sentido. Tu programa ya tiene un BFS probado y no quieres escribir otro algoritmo. La reducción del tema lo permite: cada calle de `p` minutos se convierte en una cadena de `p` calles de un minuto.

Aquí **el BFS no lo escribes tú**: está en `tests/public.rs`. Tú escribes solo la transformación. Si es correcta, el BFS ya probado da las distancias.

## Lo que hay que escribir

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.

**`expandir(n: usize, aristas: &[(usize, usize, u32)]) -> (usize, Vec<(usize, usize)>)`** recibe un grafo dirigido de `n` vértices, con aristas `(u, v, p)` y `p ≥ 1`. Devuelve un grafo dirigido sin pesos:

- el número de vértices del grafo nuevo;
- sus aristas, como pares `(desde, hacia)`.

Los vértices originales conservan su número. Los vértices nuevos se numeran desde `n` en adelante. Una arista de peso 1 queda igual. Una de peso `p` añade `p − 1` vértices nuevos, **que no se comparten** con ninguna otra arista, y se vuelve `p` aristas.

## Ejemplo

El grafo de `n = 3` con `0 → 1` de peso 3, `0 → 2` de peso 1 y `2 → 1` de peso 1 se transforma en 5 vértices y 5 aristas: `0 → 3`, `3 → 4`, `4 → 1`, `0 → 2` y `2 → 1`. El orden de las aristas no importa.

| Grafo | Vértices y aristas nuevos | Distancias desde 0 |
|---|---|---|
| `n = 3`: `0→1 (3)`, `0→2 (1)`, `2→1 (1)` | 5 y 5 | `0 2 1` |
| `n = 2`: `0→1 (4)` | 5 y 4 | `0 4` |
| `n = 3`: `1→2 (2)` | 4 y 2 | `0 - -` |

Sin la transformación, BFS diría que del 0 al 1 hay un paso, y no dos.

## Cómo se comprueba

El programa recibe una operación por línea y responde una línea:

- `tamano n u v p u v p …` responde los vértices y las aristas del grafo nuevo;
- `distancias s n u v p u v p …` corre BFS sobre tu grafo desde `s` y responde la distancia a cada vértice **original**, con `-` si no se llega.

Los pesos llegan hasta 50 y `n` hasta 200. Los pesos pequeños son una condición de esta reducción: con un peso de 10⁹, el grafo no cabría en memoria.

Si falla, vuelve a la sección «Resolver un problema con otro» del tema.
