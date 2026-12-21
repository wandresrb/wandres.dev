# Distancias y camino en un grafo

Una aplicación de transporte quiere decir por cuántos tramos pasa cada viaje y cuál es la ruta. Todos los tramos cuentan igual. Vas a escribir BFS sobre listas de adyacencia, y además el tamaño máximo de la cola, que es lo que dice cuánta memoria necesita el recorrido.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`Grafo::nuevo(n: usize) -> Grafo`** crea un grafo con vértices `0` a `n − 1` y sin aristas.

**`arista(&mut self, a: usize, b: usize)`** añade una arista **no dirigida**: debe quedar en la lista de `a` y en la de `b`. No se repiten aristas ni hay bucles sobre un vértice.

**`bfs(&self, s: usize) -> Recorrido`** recorre desde `s`, con `VecDeque` y mirando los vecinos **de menor a mayor**. Marca cada vértice al meterlo. Rellena los campos públicos de `Recorrido`:

- `orden`: los vértices en el orden en que salen de la cola;
- `dist`: la distancia en aristas de cada vértice, o `None` si no se alcanza;
- `padre`: el vértice desde el que se descubrió, o `None`;
- `pico`: el mayor tamaño que tuvo la cola en cualquier momento, contando el origen.

**`camino(&self, t: usize) -> Option<Vec<usize>>`**, en `Recorrido`, devuelve los vértices del origen a `t`, siguiendo los padres, o `None` si no se alcanza.

## Ejemplos

Grafo de 8 vértices con aristas 0-1, 0-2, 1-3, 2-3, 2-4, 3-5, 4-5, 6-7, desde `s = 0`:

| Consulta | Respuesta |
|---|---|
| orden | `0 1 2 3 4 5` |
| distancia a 5 | `3` |
| distancia a 6 | `-` |
| camino a 5 | `0 1 3 5` |
| camino a 6 | `-` |
| pico de la cola | `2` |

El caso que atrapa a quien marca al sacar: en el triángulo 0-1, 0-2, 1-2 desde 0, la distancia a 2 es 1 y el pico es 2.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Si falla, vuelve a la sección «Por capas, con una cola» del tema.
