# Escribe Bellman-Ford pasada por pasada

Una empresa de transporte tiene rutas que cuestan y rutas que pagan, porque traen carga de vuelta. Quiere saber el costo mínimo desde su base a cada ciudad, y que el programa le avise si existe un circuito que da dinero sin fin, porque entonces los costos mínimos no significan nada.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

```rust
pub fn bellman_ford(n: usize, aristas: &[(usize, usize, i64)], origen: usize) -> (Vec<Vec<Option<i64>>>, bool)
```

`n` es el número de vértices, al menos 2. Devuelve dos cosas:

1. **Una lista con `n − 1` arrays**: las distancias justo después de cada pasada, con `None` en los vértices que todavía no se alcanzan.
2. **`true` si hay un ciclo negativo alcanzable desde `origen`**, y `false` si no.

## Las reglas

1. En cada pasada se relajan todas las aristas, **en el orden en que vienen**. Dentro de una pasada se usan los valores ya actualizados.
2. Siempre se hacen las `n − 1` pasadas, aunque una no cambie nada.
3. No se relaja desde un vértice con `None`. No es un número grande.
4. Después se hace una pasada más solo para comprobar: si mejoraría algo, hay un ciclo negativo.

## Ejemplo: el grafo del tema

Cinco vértices, origen 0, aristas en este orden: 0→1 (6), 0→2 (7), 1→3 (5), 2→1 (−3), 2→3 (8), 3→4 (−2), 1→4 (9).

| Pasada | Distancias |
|---|---|
| 1 | `0 4 7 11 9` |
| 2 | `0 4 7 9 7` |
| 3 | `0 4 7 9 7` |
| 4 | `0 4 7 9 7` |

No hay ciclo negativo.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

## Casos que atrapan

- Un ciclo negativo que el origen **no** alcanza no cuenta: la respuesta es `no`.
- Un peso negativo no implica un ciclo negativo.
- Con el ciclo, las `n − 1` pasadas parecen normales. Solo la pasada de comprobar lo delata.

Si falla, vuelve a la sección «Detectar un ciclo negativo» del tema.
