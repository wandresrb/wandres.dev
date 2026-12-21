# El orden de compilación

Un sistema de compilación recibe las dependencias de un proyecto y debe decidir en qué orden construir cada módulo. Si hay una dependencia circular, no debe intentar nada: tiene que avisar.

Una arista `a → b` significa que `a` se compila antes que `b`.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`orden(n: usize, aristas: &[(usize, usize)]) -> Option<Vec<usize>>`** devuelve un orden topológico de los `n` vértices, o `None` si hay un ciclo.

Hay varios órdenes válidos y la prueba compara uno, así que sigue exactamente el método del tema:

- recorre con DFS desde cada vértice sin visitar, en orden de número;
- mira los vecinos de menor a mayor;
- agrega cada vértice a la salida al cerrarlo;
- invierte la lista al final.

Con cualquier arista que llegue a un vértice **abierto**, hay un ciclo. Una arista repetida o varias aristas hacia un mismo vértice no son un ciclo.

## Ejemplos

| `n` | Aristas | Respuesta |
|---|---|---|
| 5 | 1→0, 1→2, 0→3, 2→3, 3→4 | `1 2 0 3 4` |
| 3 | 0→1, 1→2 | `0 1 2` |
| 3 | sin aristas | `2 1 0` |
| 6 | 0→1, 0→2, 1→2, 3→4, 4→5, 5→3 | `ciclo` |
| 2 | 0→1, 1→0 | `ciclo` |
| 2 | 1→1 | `ciclo` |

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Si falla, vuelve a la sección «El último en cerrar va primero» del tema.
