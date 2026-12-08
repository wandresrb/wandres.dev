# Entradas, salidas y ciclos

Un gestor de paquetes quiere saber si las dependencias de un proyecto tienen un ciclo, para avisar antes de intentar instalar nada. Vas a escribir DFS con sus tres estados y a devolver todo lo que el recorrido revela.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`Dirigido::nuevo(n: usize) -> Dirigido`** crea un grafo dirigido con vértices `0` a `n − 1`.

**`arista(&mut self, a: usize, b: usize)`** añade la arista `a → b`.

**`recorrer(&self) -> Recorrido`** hace el DFS del tema: arranca desde cada vértice sin visitar, en orden de número, y mira los vecinos de menor a mayor. Rellena:

- `pre`: el preorden;
- `post`: el postorden;
- `ciclo`: `true` si alguna arista llegó a un vértice **abierto**.

Una arista que llega a un vértice cerrado no es un ciclo. Puede haber una arista de un vértice a sí mismo: eso es un ciclo, porque el vértice está abierto al examinarla. Los recorridos son pequeños, y la recursión basta.

## Ejemplos

| Aristas | `pre` | `post` | `ciclo` |
|---|---|---|---|
| 0→1, 0→2, 1→3, 2→3, 3→4, 5→4 (6 vértices) | `0 1 3 4 2 5` | `4 3 1 2 0 5` | `no` |
| las mismas, más 4→1 | `0 1 3 4 2 5` | `4 3 1 2 0 5` | `si` |
| 0→1, 1→2 (3 vértices) con 2→0 | `0 1 2` | `2 1 0` | `si` |
| sin aristas (2 vértices) | `0 1` | `0 1` | `no` |
| 1→0 (2 vértices) | `0 1` | `0 1` | `no` |

La última fila: al llegar al 1, el 0 ya está cerrado. No es un ciclo.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Si falla, vuelve a la sección «Lo que dice el estado de un vértice» del tema.
