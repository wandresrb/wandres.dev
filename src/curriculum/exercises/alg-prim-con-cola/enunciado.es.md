# Prim con una cola de prioridad

Una red de sensores crece desde una estación central, la número 0. Cada día se conecta una estación más, y se quiere gastar lo mínimo en total. El registro de obra necesita saber **en qué orden** entra cada tramo. Kruskal da el mismo peso, pero no ese orden: aquí el árbol tiene que crecer desde el 0.

## Lo que hay que escribir

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.

**`prim(n: usize, aristas: &[(usize, usize, i64)]) -> Vec<(usize, usize, i64)>`** recibe un grafo no dirigido con vértices de 0 a `n − 1`. Cada arista `(u, v, peso)` se puede recorrer en los dos sentidos. Devuelve las aristas del árbol como `(desde, hacia, peso)`, **en el orden en que entran**, donde `desde` ya estaba en el árbol y `hacia` es el vértice nuevo.

La cola debe sacar primero el menor `(peso, hacia, desde)`. Esa regla resuelve los empates y hace única la respuesta.

Usa `std::collections::BinaryHeap` con `std::cmp::Reverse`, o tu propio heap, con borrado perezoso: cuando sale una entrada cuyo vértice ya está dentro, se descarta.

Si el grafo no es conexo, devuelve el árbol de lo que se alcanza desde el 0. Con `n = 1` o sin aristas, devuelve una lista vacía.

## Ejemplos

| Grafo | Resultado |
|---|---|
| `n = 3`, `(0,1,2) (1,2,2) (0,2,3)` | `0-1-2 1-2-2` |
| `n = 4`, `(0,1,7) (0,2,2) (1,2,3) (2,3,8) (1,3,1)` | `0-2-2 2-1-3 1-3-1` |
| `n = 3`, `(1,2,1) (0,1,5) (0,2,6)` | `0-1-5 1-2-1` |

En el último, la arista 1–2 es la más barata del grafo, pero no toca al 0: tiene que esperar.

## Casos que suelen fallar

- Tomar la arista más barata de todo el grafo da el peso correcto y **otro orden**.
- Ordenar la cola por distancia acumulada es Dijkstra, no Prim.
- Sin descartar las entradas viejas, un vértice entra dos veces.

## Cómo se comprueba

El programa recibe una línea por grafo: `prim n u v p u v p …`, y responde el peso total seguido de cada entrada como `desde-hacia-peso`, en orden. Los pesos pueden ser negativos o repetirse, y `n` llega hasta 1000.

Si falla, vuelve a la sección «Prim: crecer desde un vértice» del tema.
