# Escribe Floyd-Warshall paso a paso

Un operador de red mide la latencia entre pares de centros de datos y aplica correcciones que pueden ser negativas. Necesita la tabla completa entre todos los pares, y que el programa avise si las correcciones crean un circuito de latencia negativa, porque entonces la tabla no significa nada.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

```rust
pub fn floyd_warshall(n: usize, aristas: &[(usize, usize, i64)]) -> Vec<Matriz>
pub fn hay_ciclo_negativo(d: &Matriz) -> bool
```

`Matriz` es `Vec<Vec<Option<i64>>>`, y `None` significa que no se conoce camino.

La matriz inicial tiene 0 en la diagonal y el peso de cada arista en `d[u][v]`, y `None` en el resto. No hay aristas de un vértice a sí mismo. Si una arista se repite, se queda la de menor peso.

`floyd_warshall` devuelve **`n` matrices**, una copia después de terminar cada valor de `k`, de `k = 0` a `k = n − 1`. Usa una sola matriz, que se modifica en el sitio. El bucle de `k` va por fuera.

`hay_ciclo_negativo` recibe la última matriz y dice si la diagonal tiene algún valor negativo.

## Ejemplo: el grafo del tema

Aristas 0→1 (3), 0→3 (7), 1→2 (−2), 2→0 (2), 2→3 (1), 3→1 (4).

| Tras `k` | Filas de la matriz, separadas por `/` |
|---|---|
| 0 | `0 3 - 7 / - 0 -2 - / 2 5 0 1 / - 4 - 0` |
| 1 | `0 3 1 7 / - 0 -2 - / 2 5 0 1 / - 4 2 0` |
| 2 | `0 3 1 2 / 0 0 -2 -1 / 2 5 0 1 / 4 4 2 0` |
| 3 | `0 3 1 2 / 0 0 -2 -1 / 2 5 0 1 / 4 4 2 0` |

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

## Casos que atrapan

- `k` por dentro: el resultado sale incorrecto sin ningún error.
- `None` tratado como un número.
- Aristas negativas sin ciclo: la respuesta de `ciclo` es `no`.

Si falla, vuelve a la sección «El subproblema: qué vértices se permite usar» del tema.
